'use client';

export type OutputFormat = 'mp3' | 'wav' | 'ogg' | 'aiff';
export type Mp3Bitrate = 128 | 192 | 256 | 320;
export type ChannelMode = 'original' | 'mono' | 'stereo';
export type SampleRateOption = 'original' | 22050 | 44100 | 48000;

export interface ConversionOptions {
  format: OutputFormat;
  bitrate: Mp3Bitrate;
  channels: ChannelMode;
  sampleRate: SampleRateOption;
  normalize?: boolean;
}

export interface ConversionResult {
  blob: Blob;
  url: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  durationSeconds: number;
  sampleRate: number;
  channels: number;
}

export interface DecodedPcm {
  channelData: Float32Array[];
  sampleRate: number;
  durationSeconds: number;
}

export const FORMAT_META: Record<
  OutputFormat,
  {
    label: string;
    ext: string;
    mimeType: string;
    tagline: string;
    supportsBitrate: boolean;
  }
> = {
  mp3: {
    label: 'MP3',
    ext: 'mp3',
    mimeType: 'audio/mpeg',
    tagline: 'Universal & compact',
    supportsBitrate: true,
  },
  wav: {
    label: 'WAV',
    ext: 'wav',
    mimeType: 'audio/wav',
    tagline: 'Lossless 16-bit PCM',
    supportsBitrate: false,
  },
  ogg: {
    label: 'OGG',
    ext: 'ogg',
    mimeType: 'audio/ogg',
    tagline: 'Open compressed audio',
    supportsBitrate: true,
  },
  aiff: {
    label: 'AIFF',
    ext: 'aiff',
    mimeType: 'audio/aiff',
    tagline: 'Apple lossless studio',
    supportsBitrate: false,
  },
};

export const ACCEPTED_AUDIO_EXTENSIONS =
  '.opus,.ogg,.oga,.mp3,.wav,.m4a,.aac,.flac,.webm,.aiff,.aif,.mp4,.mov,.3gp,audio/*';

export function detectSourceFormatLabel(file: File): string {
  const name = file.name.toLowerCase();
  const ext = name.includes('.') ? name.slice(name.lastIndexOf('.') + 1) : '';

  if (ext === 'opus' || name.includes('ptt-') || name.includes('-wa')) {
    if (ext === 'opus') return 'WhatsApp OPUS';
    if (ext === 'ogg' || ext === 'oga') return 'WhatsApp OGG';
    if (ext === 'm4a') return 'WhatsApp M4A';
    if (ext === 'aac') return 'WhatsApp AAC';
  }

  switch (ext) {
    case 'opus':
      return 'OPUS';
    case 'ogg':
    case 'oga':
      return 'OGG';
    case 'mp3':
      return 'MP3';
    case 'wav':
      return 'WAV';
    case 'm4a':
      return 'M4A';
    case 'aac':
      return 'AAC';
    case 'flac':
      return 'FLAC';
    case 'webm':
      return 'WebM';
    case 'aiff':
    case 'aif':
      return 'AIFF';
    case 'mp4':
    case 'mov':
      return 'Video Audio';
    default:
      if (file.type.startsWith('audio/')) {
        return file.type.replace('audio/', '').toUpperCase().slice(0, 10);
      }
      return 'AUDIO';
  }
}

export function buildOutputFileName(originalName: string, format: OutputFormat): string {
  const base = originalName.replace(/\.[^/.]+$/, '').trim() || 'converted-audio';
  return `${base}.${FORMAT_META[format].ext}`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let n = bytes;
  let i = 0;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${n < 10 && i > 0 ? n.toFixed(1) : Math.round(n)} ${units[i]}`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.round(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function yieldToMain(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function isOggContainer(bytes: Uint8Array, fileName: string): boolean {
  // Check OggS magic header: 0x4F 0x67 0x67 0x53
  if (bytes.length >= 4 && bytes[0] === 0x4f && bytes[1] === 0x67 && bytes[2] === 0x67 && bytes[3] === 0x53) {
    return true;
  }
  const lower = fileName.toLowerCase();
  return lower.endsWith('.opus') || lower.endsWith('.ogg') || lower.endsWith('.oga');
}

function getAudioContextConstructor(): typeof AudioContext {
  const win = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
  const Ctor = win.AudioContext || win.webkitAudioContext;
  if (!Ctor) {
    throw new Error('Your browser does not support Web Audio decoding.');
  }
  return Ctor;
}

interface OggOpusDecoderInstance {
  ready: Promise<void>;
  decodeFile: (data: Uint8Array) => Promise<{
    channelData: Float32Array[];
    samplesDecoded: number;
    sampleRate: number;
  }>;
  free: () => void;
}

interface OggOpusDecoderGlobal {
  OggOpusDecoder: new () => OggOpusDecoderInstance;
}

let oggDecoderScriptPromise: Promise<OggOpusDecoderGlobal> | null = null;

function loadOggOpusDecoderScript(): Promise<OggOpusDecoderGlobal> {
  const win = window as unknown as Record<string, unknown>;
  const existing = win['ogg-opus-decoder'] as OggOpusDecoderGlobal | undefined;
  if (existing?.OggOpusDecoder) {
    return Promise.resolve(existing);
  }
  if (!oggDecoderScriptPromise) {
    oggDecoderScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '/vendor/ogg-opus-decoder.min.js';
      script.async = true;
      script.onload = () => {
        const mod = (window as unknown as Record<string, unknown>)['ogg-opus-decoder'] as
          | OggOpusDecoderGlobal
          | undefined;
        if (mod?.OggOpusDecoder) {
          resolve(mod);
        } else {
          oggDecoderScriptPromise = null;
          reject(new Error('Ogg/Opus decoder failed to initialize.'));
        }
      };
      script.onerror = () => {
        oggDecoderScriptPromise = null;
        reject(new Error('Failed to load Ogg/Opus fallback decoder.'));
      };
      document.head.appendChild(script);
    });
  }
  return oggDecoderScriptPromise;
}

async function decodeWithOggOpusFallback(bytes: Uint8Array): Promise<DecodedPcm> {
  const { OggOpusDecoder } = await loadOggOpusDecoderScript();
  const decoder = new OggOpusDecoder();
  try {
    await decoder.ready;
    const decoded = await decoder.decodeFile(bytes);
    if (!decoded.channelData || decoded.channelData.length === 0 || decoded.samplesDecoded === 0) {
      throw new Error('Could not decode Ogg/Opus audio stream.');
    }
    const sampleRate = decoded.sampleRate || 48000;
    return {
      channelData: decoded.channelData,
      sampleRate,
      durationSeconds: decoded.samplesDecoded / sampleRate,
    };
  } finally {
    decoder.free();
  }
}

export async function decodeAudioFile(file: File): Promise<DecodedPcm> {
  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);

  // Try native Web Audio API first (fast, supports MP3, WAV, M4A, AAC, FLAC, WebM, MP4, and Ogg/Opus on Chrome/Edge/Firefox)
  const AudioCtx = getAudioContextConstructor();
  const ctx = new AudioCtx();
  try {
    // decodeAudioData detaches the passed ArrayBuffer, so pass a copy when Ogg fallback might be needed
    const copy = arrayBuffer.slice(0);
    const audioBuffer = await ctx.decodeAudioData(copy);
    const channelData: Float32Array[] = [];
    for (let ch = 0; ch < audioBuffer.numberOfChannels; ch++) {
      channelData.push(new Float32Array(audioBuffer.getChannelData(ch)));
    }
    return {
      channelData,
      sampleRate: audioBuffer.sampleRate,
      durationSeconds: audioBuffer.duration,
    };
  } catch (nativeErr) {
    // Fallback for WhatsApp .opus / .ogg files on browsers where Web Audio cannot decode Ogg Opus (e.g. older Safari/iOS)
    if (isOggContainer(bytes, file.name)) {
      try {
        return await decodeWithOggOpusFallback(bytes);
      } catch {
        throw new Error(
          'Unable to decode this OGG/OPUS file. Please ensure it is a valid WhatsApp voice note or audio file.',
        );
      }
    }
    throw new Error(
      nativeErr instanceof Error && nativeErr.message
        ? `Unsupported or corrupted audio file (${nativeErr.message}).`
        : 'Unsupported or corrupted audio file. Try MP3, WAV, M4A, AAC, OGG, OPUS, FLAC, or WebM.',
    );
  } finally {
    await ctx.close().catch(() => {});
  }
}

async function processAudioBuffer(
  decoded: DecodedPcm,
  targetChannels: ChannelMode,
  targetSampleRate: SampleRateOption,
  normalize: boolean,
): Promise<DecodedPcm> {
  const srcChannels = Math.min(decoded.channelData.length, 2);
  const outChannels: 1 | 2 =
    targetChannels === 'mono' ? 1 : targetChannels === 'stereo' ? 2 : srcChannels === 1 ? 1 : 2;
  const outSampleRate = targetSampleRate === 'original' ? decoded.sampleRate : targetSampleRate;

  let workingChannels: Float32Array[] = decoded.channelData.slice(0, srcChannels);
  let workingRate = decoded.sampleRate;

  // Resample or remix via OfflineAudioContext when sample rate or channel count changes
  if (outSampleRate !== workingRate || outChannels !== workingChannels.length) {
    const numFrames = Math.max(1, Math.ceil((workingChannels[0].length / workingRate) * outSampleRate));
    const offlineCtx = new OfflineAudioContext(outChannels, numFrames, outSampleRate);
    const srcBuffer = offlineCtx.createBuffer(workingChannels.length, workingChannels[0].length, workingRate);
    for (let ch = 0; ch < workingChannels.length; ch++) {
      srcBuffer.copyToChannel(workingChannels[ch] as Float32Array<ArrayBuffer>, ch);
    }
    const source = offlineCtx.createBufferSource();
    source.buffer = srcBuffer;
    source.connect(offlineCtx.destination);
    source.start(0);
    const rendered = await offlineCtx.startRendering();
    workingChannels = [];
    for (let ch = 0; ch < rendered.numberOfChannels; ch++) {
      workingChannels.push(new Float32Array(rendered.getChannelData(ch)));
    }
    workingRate = rendered.sampleRate;
  }

  // Optional peak loudness normalization (great for quiet WhatsApp voice notes)
  if (normalize && workingChannels.length > 0) {
    let peak = 0;
    for (const ch of workingChannels) {
      for (let i = 0; i < ch.length; i++) {
        const abs = Math.abs(ch[i]);
        if (abs > peak) peak = abs;
      }
    }
    if (peak > 0.001 && peak < 0.96) {
      const gain = Math.min(0.95 / peak, 6);
      for (const ch of workingChannels) {
        for (let i = 0; i < ch.length; i++) {
          ch[i] = Math.max(-1, Math.min(1, ch[i] * gain));
        }
      }
    }
  }

  return {
    channelData: workingChannels,
    sampleRate: workingRate,
    durationSeconds: workingChannels[0].length / workingRate,
  };
}

function floatToInt16(float32: Float32Array): Int16Array {
  const out = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    out[i] = s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff);
  }
  return out;
}

async function encodeMp3(
  pcm: DecodedPcm,
  bitrate: Mp3Bitrate,
  onProgress?: (pct: number) => void,
): Promise<Blob> {
  const { Mp3Encoder } = await import('@breezystack/lamejs');
  const channels = pcm.channelData.length >= 2 ? 2 : 1;
  const encoder = new Mp3Encoder(channels, pcm.sampleRate, bitrate);

  const left = floatToInt16(pcm.channelData[0]);
  const right = channels === 2 ? floatToInt16(pcm.channelData[1]) : undefined;

  const chunks: Uint8Array<ArrayBuffer>[] = [];
  const blockSize = 1152 * 40; // ~1 second per chunk for smooth UI progress
  const totalSamples = left.length;

  for (let i = 0; i < totalSamples; i += blockSize) {
    const leftChunk = left.subarray(i, i + blockSize);
    const encoded =
      channels === 2 && right
        ? encoder.encodeBuffer(leftChunk, right.subarray(i, i + blockSize))
        : encoder.encodeBuffer(leftChunk);

    if (encoded.length > 0) {
      chunks.push(new Uint8Array(encoded));
    }

    onProgress?.(Math.min(95, Math.round(((i + blockSize) / totalSamples) * 95)));
    await yieldToMain();
  }

  const tail = encoder.flush();
  if (tail.length > 0) {
    chunks.push(new Uint8Array(tail));
  }

  onProgress?.(100);
  return new Blob(chunks, { type: 'audio/mpeg' });
}

function encodeWav(pcm: DecodedPcm): Blob {
  const numChannels = pcm.channelData.length >= 2 ? 2 : 1;
  const sampleRate = pcm.sampleRate;
  const numSamples = pcm.channelData[0].length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = numSamples * blockAlign;

  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // 16-bit
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const s = Math.max(-1, Math.min(1, pcm.channelData[ch][i]));
      view.setInt16(offset, s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff), true);
      offset += 2;
    }
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

/** Write 80-bit IEEE 754 extended float for AIFF COMM sampleRate field. */
function writeExtended80(view: DataView, offset: number, value: number): void {
  let v = value;
  let exponent = 16383 + 31;
  while (v < 0x80000000 && exponent > 0) {
    v *= 2;
    exponent--;
  }
  const hiMantissa = Math.floor(v) >>> 0;
  const loMantissa = Math.floor((v - hiMantissa) * 0x100000000) >>> 0;
  view.setUint16(offset, exponent, false);
  view.setUint32(offset + 2, hiMantissa, false);
  view.setUint32(offset + 6, loMantissa, false);
}

function encodeAiff(pcm: DecodedPcm): Blob {
  const numChannels = pcm.channelData.length >= 2 ? 2 : 1;
  const sampleRate = pcm.sampleRate;
  const numSamples = pcm.channelData[0].length;
  const bytesPerSample = 2;
  const soundDataSize = numSamples * numChannels * bytesPerSample;
  const totalSize = 54 + soundDataSize;

  const buffer = new ArrayBuffer(totalSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'FORM');
  view.setUint32(4, totalSize - 8, false);
  writeStr(8, 'AIFF');

  // COMM chunk
  writeStr(12, 'COMM');
  view.setUint32(16, 18, false);
  view.setUint16(20, numChannels, false);
  view.setUint32(22, numSamples, false);
  view.setUint16(26, 16, false);
  writeExtended80(view, 28, sampleRate);

  // SSND chunk
  writeStr(38, 'SSND');
  view.setUint32(42, soundDataSize + 8, false);
  view.setUint32(46, 0, false); // offset
  view.setUint32(50, 0, false); // blockSize

  let offset = 54;
  for (let i = 0; i < numSamples; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const s = Math.max(-1, Math.min(1, pcm.channelData[ch][i]));
      view.setInt16(offset, s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff), false);
      offset += 2;
    }
  }

  return new Blob([buffer], { type: 'audio/aiff' });
}

async function encodeOgg(
  pcm: DecodedPcm,
  bitrate: Mp3Bitrate,
  onProgress?: (pct: number) => void,
): Promise<Blob> {
  const { createOggEncoder } = await import('wasm-media-encoders');
  const encoder = await createOggEncoder();
  const channels: 1 | 2 = pcm.channelData.length >= 2 ? 2 : 1;

  // Map kbps preset to Vorbis VBR quality (0..10)
  const vbrQuality = bitrate <= 128 ? 4 : bitrate <= 192 ? 6 : bitrate <= 256 ? 8 : 9;

  encoder.configure({
    channels,
    sampleRate: pcm.sampleRate,
    vbrQuality,
  });

  const chunks: Uint8Array<ArrayBuffer>[] = [];
  const blockSize = 44100; // ~1s chunks
  const totalSamples = pcm.channelData[0].length;

  for (let i = 0; i < totalSamples; i += blockSize) {
    const slice =
      channels === 2
        ? [pcm.channelData[0].subarray(i, i + blockSize), pcm.channelData[1].subarray(i, i + blockSize)]
        : [pcm.channelData[0].subarray(i, i + blockSize)];

    const out = encoder.encode(slice);
    if (out.length > 0) {
      chunks.push(new Uint8Array(out));
    }

    onProgress?.(Math.min(95, Math.round(((i + blockSize) / totalSamples) * 95)));
    await yieldToMain();
  }

  const tail = encoder.finalize();
  if (tail.length > 0) {
    chunks.push(new Uint8Array(tail));
  }

  onProgress?.(100);
  return new Blob(chunks, { type: 'audio/ogg' });
}

export async function convertAudioFile(
  file: File,
  options: ConversionOptions,
  onProgress?: (pct: number, stage: string) => void,
): Promise<ConversionResult> {
  onProgress?.(8, 'Reading & decoding audio...');
  const decoded = await decodeAudioFile(file);

  onProgress?.(25, 'Preparing audio stream...');
  const processed = await processAudioBuffer(
    decoded,
    options.channels,
    options.sampleRate,
    Boolean(options.normalize),
  );

  let blob: Blob;
  const label = FORMAT_META[options.format].label;

  if (options.format === 'mp3') {
    onProgress?.(32, `Encoding ${label} (${options.bitrate} kbps)...`);
    blob = await encodeMp3(processed, options.bitrate, (p) => {
      onProgress?.(32 + Math.round(p * 0.66), `Encoding ${label}...`);
    });
  } else if (options.format === 'ogg') {
    onProgress?.(32, `Encoding ${label}...`);
    blob = await encodeOgg(processed, options.bitrate, (p) => {
      onProgress?.(32 + Math.round(p * 0.66), `Encoding ${label}...`);
    });
  } else if (options.format === 'wav') {
    onProgress?.(60, 'Writing WAV PCM...');
    await yieldToMain();
    blob = encodeWav(processed);
  } else {
    onProgress?.(60, 'Writing AIFF PCM...');
    await yieldToMain();
    blob = encodeAiff(processed);
  }

  onProgress?.(100, 'Ready to download');

  return {
    blob,
    url: URL.createObjectURL(blob),
    fileName: buildOutputFileName(file.name, options.format),
    mimeType: FORMAT_META[options.format].mimeType,
    sizeBytes: blob.size,
    durationSeconds: processed.durationSeconds,
    sampleRate: processed.sampleRate,
    channels: processed.channelData.length,
  };
}
