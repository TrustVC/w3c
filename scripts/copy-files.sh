#!/bin/bash

### THIS SCRIPT STAGES THE CONTEXT FILES IN ./public/context FOR DEPLOYMENT TO S3 + CLOUDFRONT

# Define the source and destination directories
SOURCE_DIR="./packages/w3c-context/src/context"
DEST_DIR="./public/context"

# Remove the existing 'public' directory and its contents
rm -rf ./public

# Ensure the destination directory exists
mkdir -p "$DEST_DIR"

# List of files to copy
FILES=(
  "attachments-context.json"
  "bill-of-exchange.json"
  "bill-of-exchange-documentary-credit.json"
  "bill-of-lading.json"
  "bill-of-lading-carrier.json"
  "coo.json"
  "credentials-status-v1.json"
  "invoice.json"
  "obligation-records-context.json"
  "opencerts-demo-context.json"
  "promissory-note.json"
  "qrcode-context.json"
  "render-method-context.json"
  "render-method-context-v2.json"
  "transferable-records-context.json"
  "warehouse-receipt.json"
)

# Copy each file
for FILE in "${FILES[@]}"; do
  cp "$SOURCE_DIR/$FILE" "$DEST_DIR/"
done

# Optional: output a message when done
echo "Files have been copied to $DEST_DIR"
