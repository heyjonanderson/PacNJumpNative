#include <stddef.h>
void *malloc(size_t); void free(void *); void *realloc(void *, size_t);
void qsort(void *, size_t, size_t, int (*)(const void *, const void *));
static inline int abs(int x) { return x < 0 ? -x : x; }
#define alloca(n) __builtin_alloca(n)
