export const downloadText = (filename: string, text: string, type: string = 'text/plain'): void => {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const anchor = document.createElement('a');

  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  setTimeout((): void => URL.revokeObjectURL(url), 1000);
};

export const downloadSgf = (filename: string, sgf: string): void => {
  downloadText(filename, sgf, 'application/x-go-sgf');
};

export const downloadJson = (filename: string, data: unknown): void => {
  downloadText(filename, JSON.stringify(data, null, 2), 'application/json');
};

export const todayStamp = (): string => new Date().toISOString().slice(0, 10);
