export interface AskVideoRequest {
  videoUrl: string;
  question: string;
}

export interface AskVideoData {
  success: boolean;
  video_id: string;
  question: string;
  answer: string;
}

export interface AskVideoResponse {
  success: boolean;
  message: string;
  data: AskVideoData;
}

export interface ApiValidationError {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  message?: string;
  errors?: ApiValidationError[];
}
