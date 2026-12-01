#!/usr/bin/env node
import { createInterface } from 'node:readline';
import { stdin, stdout, stderr } from 'node:process';
import { cleanLink } from '../src/clean-link.mjs';

const args = process.argv.slice(2);

if (args.length === 1 && (args[0] === '--help' || args[0] === '-h')) {
  stdout.write(`Kullanım: node bin/link-ayikla.mjs [URL ...]
Argüman verilmezse her satırda bir URL olacak şekilde standart girdiyi okur.
Çıkış kodları: 0 başarılı, 1 giriş hatası, 2 atlanan bağlantı var.
`);
} else if (args.length === 0 && stdin.isTTY) {
  stderr.write('Bir URL ver veya bağlantıları standart girdiden gönder. Yardım için --help.\n');
  process.exitCode = 1;
} else {
  const links = args.length > 0 ? args : createInterface({ input: stdin, crlfDelay: Infinity });
  let line = 0;
  let foundLink = false;

  try {
    for await (const input of links) {
      line += 1;
      if (args.length === 0 && !input.trim()) continue;
      foundLink = true;

      const result = cleanLink(input);
      if (result.kind === 'ok') {
        stdout.write(`${result.link}\n`);
        continue;
      }

      const reason = result.kind === 'sensitive'
        ? 'Olası erişim belirteci veya imza içeriyor.'
        : 'Geçerli bir HTTP veya HTTPS bağlantısı değil.';
      stderr.write(`${line}. bağlantı atlandı. ${reason}\n`);
      process.exitCode = 2;
    }

    if (!foundLink) {
      stderr.write('Girdide bağlantı bulunamadı.\n');
      process.exitCode = 1;
    }
  } catch (error) {
    if (!(error instanceof Error) || typeof error.code !== 'string') throw error;
    stderr.write('Girdi okunamadı.\n');
    process.exitCode = 1;
  }
}
