declare module "pdf-text-extract" {
  interface ExtractOptions {
    splitPages?: boolean;
    encoding?: string;
    layout?: string;
  }

  function extract(
    filePath: string,
    options: ExtractOptions,
    callback: (err: Error | null, pages?: string[]) => void
  ): void;

  export default extract;
}
