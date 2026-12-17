// Turn an unknown thrown value into a readable message (avoids "[object Object]")
export const getErrorMessage = (err: unknown): string => {
  if (err instanceof Error) return err.message;
  switch (typeof err) {
    case 'string':
      return err;
    case 'number':
    case 'boolean':
    case 'bigint':
    case 'symbol':
      return err.toString();
    case 'undefined':
      return 'undefined';
    case 'function':
      return `[function ${err.name || 'anonymous'}]`;
    default:
      if (err === null) return 'null';
      try {
        return JSON.stringify(err);
      } catch {
        // Circular structures / BigInt values can't be serialised
        return 'Unknown error (unserialisable value)';
      }
  }
};
