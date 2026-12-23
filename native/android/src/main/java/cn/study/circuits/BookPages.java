package cn.study.circuits;

import java.io.BufferedReader;
import java.io.EOFException;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.regex.Pattern;

/** Immutable APK page directory. Each WebView request owns its own bounded stream. */
final class BookPages {
    static final String INDEX = "book-pages.tsv";
    static final String PREFIX = "assets/pages/";
    private static final Pattern PAGE = Pattern.compile("assets/pages/[0-9]{3}\\.jpg");
    private final HashMap<String,Span> ranges = new HashMap<>();

    interface OpenAsset {
        InputStream open(String name) throws IOException;
    }

    private static final class Span {
        final long offset;
        final int length;
        Span(long offset, int length) {
            this.offset = offset;
            this.length = length;
        }
    }

    BookPages(InputStream index) throws IOException {
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(index, StandardCharsets.US_ASCII))) {
            String line;
            while ((line = reader.readLine()) != null) {
                String[] fields = line.split("\t", -1);
                if (fields.length != 3 || !PAGE.matcher(fields[0]).matches())
                    throw new IOException("Invalid page entry");
                long offset = Long.parseLong(fields[1]);
                int length = Integer.parseInt(fields[2]);
                if (offset < 0 || length <= 0 || offset > Long.MAX_VALUE-length ||
                        ranges.put(fields[0], new Span(offset, length)) != null)
                    throw new IOException("Invalid page range");
            }
        } catch (NumberFormatException e) {
            throw new IOException("Invalid page number",e);
        }
    }

    InputStream open(String page, String pdf, OpenAsset source) throws IOException {
        Span span = ranges.get(page);
        if (span == null) return source.open(page);
        InputStream in = source.open(pdf);
        try {
            long left = span.offset;
            while (left > 0) {
                long n = in.skip(left);
                if (n < 0 || n > left) throw new IOException("Invalid PDF position");
                if (n == 0) {
                    if (in.read() < 0) throw new EOFException("Short PDF");
                    n = 1;
                }
                left -= n;
            }
            return new PageStream(in, span.length);
        } catch (IOException | RuntimeException e) {
            in.close();
            throw e;
        }
    }

    // InputStream instead of FilterInputStream: no inherited bulk operation may bypass the bound.
    private static final class PageStream extends InputStream {
        private final InputStream source;
        private int remaining;
        PageStream(InputStream source, int length) {
            this.source=source;
            remaining=length;
        }
        @Override public int available() throws IOException {
            return Math.min(remaining, source.available());
        }
        @Override public int read() throws IOException {
            if (remaining==0) return -1;
            int b=source.read();
            if(b<0) throw new EOFException("Short JPEG");
            remaining--;
            return b;
        }
        @Override public int read(byte[] b, int off, int len) throws IOException {
            if(off<0 || len<0 || off>b.length-len) throw new IndexOutOfBoundsException();
            if(len==0) return 0;
            if(remaining==0) return -1;
            int n=source.read(b,off,Math.min(len,remaining));
            if(n<0) throw new EOFException("Short JPEG");
            remaining-=n;
            return n;
        }
        @Override public long skip(long n) throws IOException {
            if(n<=0 || remaining==0) return 0;
            long skipped=source.skip(Math.min(n,remaining));
            if(skipped<0 || skipped>remaining) throw new IOException("Invalid page position");
            remaining-=(int)skipped;
            return skipped;
        }
        @Override public void close() throws IOException {
            remaining=0;
            source.close();
        }
    }
}

