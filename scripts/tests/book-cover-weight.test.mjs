import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { booksRegistry } from '../../app/books/lib/books-registry.ts';

// A book's cover is also its social preview image (og:image). Link previews
// drop images of several megabytes, so a heavy cover means no preview at all.
const MAX_BYTES = 1024 * 1024;

test('every registered book cover exists and stays under 1 MB', () => {
  const problems = [];
  for (const book of booksRegistry) {
    if (book.status === 'draft' || !book.coverImage) continue;
    const file = path.join('public', book.coverImage);
    if (!fs.existsSync(file)) problems.push(`${book.slug}: ${book.coverImage} is missing`);
    else if (fs.statSync(file).size > MAX_BYTES) {
      problems.push(`${book.slug}: ${book.coverImage} is ${Math.round(fs.statSync(file).size / 1024)} KB`);
    }
  }
  assert.deepEqual(problems, []);
});
