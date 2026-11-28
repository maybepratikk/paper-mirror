declare module '*.mjs' {
  export function createMirrorService(options: {
    assetsUrl: URL;
    token: string;
    interval: number;
    localBootstrap?: boolean;
  }): Promise<{
    readonly paused: boolean;
    pause(): void;
    setInterval(seconds: number): void;
    listen(host: string, port?: number): Promise<number>;
    removeListener(host: string): Promise<void>;
    close(): Promise<void>;
  }>;
}
