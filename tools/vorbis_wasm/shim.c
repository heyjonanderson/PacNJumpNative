/* libc pieces third_party/stb/stb_vorbis.c needs when built for WebAssembly without a libc. The math functions come from the page. */
#include <stddef.h>
#define STB_VORBIS_NO_STDIO
#define STB_VORBIS_NO_PUSHDATA_API
#include "../../third_party/stb/stb_vorbis.c"

extern unsigned char __heap_base;
static size_t heap_top;
void *malloc(size_t n) {                         /* bump allocator, each block headed by its size; reset() takes it all back */
    n = (n + 31) & ~(size_t)15;
    if (!heap_top) heap_top = ((size_t)&__heap_base + 15) & ~(size_t)15;
    size_t end = heap_top + n, have = (size_t)__builtin_wasm_memory_size(0) * 65536;
    if (end > have && __builtin_wasm_memory_grow(0, (end - have + 65535) / 65536) == (size_t)-1) return 0;
    unsigned char *p = (unsigned char *)heap_top; heap_top = end; *(size_t *)p = n - 16; return p + 16;
}
void free(void *p) { (void)p; }
void *memcpy(void *d, const void *s, size_t n) { unsigned char *a = d; const unsigned char *b = s; while (n--) *a++ = *b++; return d; }
void *memset(void *d, int c, size_t n) { unsigned char *a = d; while (n--) *a++ = (unsigned char)c; return d; }
int memcmp(const void *x, const void *y, size_t n) { const unsigned char *a = x, *b = y; for (; n; n--, a++, b++) if (*a != *b) return *a - *b; return 0; }
void *realloc(void *p, size_t n) { void *q = malloc(n); if (p && q) { size_t o = ((size_t *)((unsigned char *)p - 16))[0]; memcpy(q, p, o < n ? o : n); } return q; }
void qsort(void *base, size_t n, size_t w, int (*cmp)(const void *, const void *)) {      /* heapsort: no recursion, no scratch */
    unsigned char *a = base;
    #define SWAP(i, j) for (size_t k = 0; k < w; k++) { unsigned char t = a[(i) * w + k]; a[(i) * w + k] = a[(j) * w + k]; a[(j) * w + k] = t; }
    for (size_t start = n / 2, end = n; end > 1;) {
        if (start) start--; else { end--; SWAP(end, 0) }
        for (size_t r = start, c; (c = 2 * r + 1) < end; r = c) {
            if (c + 1 < end && cmp(a + c * w, a + (c + 1) * w) < 0) c++;
            if (cmp(a + r * w, a + c * w) >= 0) break;
            SWAP(r, c)
        }
    }
}

/* JS side: reset(), copy the file to alloc(n), decode(ptr, n) -> samples per channel (< 0 on failure), then read pcm()/channels()/rate() */
static short *res; static int res_ch, res_rate;
void reset(void) { heap_top = 0; }
void *alloc(size_t n) { return malloc(n); }
int decode(const unsigned char *f, int n) { return stb_vorbis_decode_memory(f, n, &res_ch, &res_rate, &res); }
short *pcm(void) { return res; }
int channels(void) { return res_ch; }
int rate(void) { return res_rate; }
