export interface VoiceRecognitionResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
}

export interface VoiceRecognitionError {
  error: string;
  message: string;
}

export class VoiceRecognition {
  private recognition: any = null;
  private isSupported = false;
  private isListening = false;

  constructor() {
    this.initialize();
  }

  private initialize() {
    if (typeof window !== 'undefined' && 'SpeechRecognition' in window) {
      this.recognition = new (window.SpeechRecognition || (window as any).webkitSpeechRecognition)();
      this.isSupported = true;
      this.setupRecognition();
    } else {
      this.isSupported = false;
    }
  }

  private setupRecognition() {
    if (!this.recognition) return;

    this.recognition.continuous = false;
    this.recognition.interimResults = true;
    this.recognition.maxAlternatives = 1;
    this.recognition.lang = 'en-US';
  }

  public get supported(): boolean {
    return this.isSupported;
  }

  public get listening(): boolean {
    return this.isListening;
  }

  public startListening(
    onResult: (result: VoiceRecognitionResult) => void,
    onError?: (error: VoiceRecognitionError) => void,
    onEnd?: () => void
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.recognition || !this.isSupported) {
        reject(new Error('Speech recognition not supported'));
        return;
      }

      if (this.isListening) {
        reject(new Error('Already listening'));
        return;
      }

      this.isListening = true;

      this.recognition.onresult = (event: any) => {
        const result = event.results[event.results.length - 1];
        const transcript = result[0].transcript;
        const confidence = result[0].confidence;
        const isFinal = result.isFinal;

        onResult({
          transcript: transcript.trim(),
          confidence,
          isFinal
        });
      };

      this.recognition.onerror = (event: any) => {
        this.isListening = false;
        const error: VoiceRecognitionError = {
          error: event.error,
          message: event.message
        };
        onError?.(error);
        reject(error);
      };

      this.recognition.onend = () => {
        this.isListening = false;
        onEnd?.();
      };

      try {
        this.recognition.start();
        resolve();
      } catch (error) {
        this.isListening = false;
        reject(error);
      }
    });
  }

  public stopListening(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.recognition || !this.isListening) {
        resolve();
        return;
      }

      this.recognition.onend = () => {
        this.isListening = false;
        resolve();
      };

      this.recognition.onerror = () => {
        this.isListening = false;
        reject(new Error('Failed to stop recognition'));
      };

      try {
        this.recognition.stop();
      } catch (error) {
        this.isListening = false;
        reject(error);
      }
    });
  }

  public setLanguage(language: string) {
    if (this.recognition) {
      this.recognition.lang = language;
    }
  }
}

// Export singleton instance
export const voiceRecognition = new VoiceRecognition();
