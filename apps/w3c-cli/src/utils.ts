import chalk from 'chalk';
import fs from 'node:fs';

export const writeFile = <T>(path: string, data: T) => {
  try {
    fs.writeFileSync(path, JSON.stringify(data));
    console.log(chalk.green(`File written successfully to ${path}`));
  } catch (err) {
    throw new Error(`Unable to write file to ${path}`, { cause: err });
  }
};

// Read and parse JSON file
export const readJsonFile = <T>(filePath: string, fileType: string): T | null => {
  try {
    const data = fs.readFileSync(filePath, { encoding: 'utf8' });
    return JSON.parse(data) as T;
  } catch (err) {
    throw new Error(`Invalid ${fileType} file path: ${filePath}`, { cause: err });
  }
};

// Validate if the directory exists
export const isDirectoryValid = (path: string): boolean => {
  try {
    fs.readdirSync(path, { encoding: 'utf-8' });
    return true;
  } catch {
    // Any read failure (missing, not a directory, no permission) means the path is unusable;
    // the caller only needs a boolean, so the underlying error is intentionally not surfaced.
    console.warn(chalk.yellow(`Invalid directory path: ${path}`));
    return false;
  }
};
