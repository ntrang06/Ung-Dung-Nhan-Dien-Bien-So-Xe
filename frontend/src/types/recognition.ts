export type RecognitionSource = 'image' | 'video' | 'camera'

export interface RecognitionCreate {
  plate_number: string
  source: RecognitionSource
  confidence: number
  recognized_at?: string
  image_path: string
}

export interface RecognitionRecord extends RecognitionCreate {
  id: number
  recognized_at: string
}
