export interface VideoMetadata {
  id: string;
  originalName: string;
  filename: string;
  size: number;
  uploadedAt: number;
  downloadCount: number;
}

export interface ConvertSettings {
  preset: string;
  fmt: 'webm' | 'mp4';
  res: 'orig' | '1080' | '720' | '480';
  qual: 'max' | 'high' | 'med' | 'small';
  aud: '192' | '128' | '96';
}
