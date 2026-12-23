/* The SDL3 calls the shell (platform/sdl/main.c, menus.h, audio.h, pack.h) makes, on top of SDL2.
 * The Wii U only has wiiu-sdl2 (SDL 2.32: GX2 renderer for the TV and the GamePad, audio through AX, the GamePad and Wii remotes as game controllers),
 * so this file includes SDL2 and then puts SDL3's spellings over it. It is not a general SDL3: only what the shell calls is here.
 *
 * Included by main.c instead of <SDL3/SDL.h> when PNJ_WIIU is defined. PNJ_WIIU_HOST builds the same thing against desktop SDL2 so the shell can be
 * run and looked at on a PC.
 *
 * Wrappers come first and the macros that hide the SDL2 names come after them, so a wrapper can still call the real SDL2 function. */
#ifndef PNJ_WIIU_SDL_H
#define PNJ_WIIU_SDL_H

#define SDL_MAIN_HANDLED 1           /* main() is the program's own */
#include <SDL2/SDL.h>
#include <stdbool.h>
#include <stdlib.h>
#include <string.h>

#ifndef SDLCALL
#define SDLCALL
#endif

/* ---------- plain renames ---------- */
#define SDLK_A SDLK_a
#define SDLK_B SDLK_b
#define SDLK_C SDLK_c
#define SDLK_D SDLK_d
#define SDLK_E SDLK_e
#define SDLK_F SDLK_f
#define SDLK_G SDLK_g
#define SDLK_H SDLK_h
#define SDLK_I SDLK_i
#define SDLK_J SDLK_j
#define SDLK_K SDLK_k
#define SDLK_L SDLK_l
#define SDLK_M SDLK_m
#define SDLK_N SDLK_n
#define SDLK_O SDLK_o
#define SDLK_P SDLK_p
#define SDLK_Q SDLK_q
#define SDLK_R SDLK_r
#define SDLK_S SDLK_s
#define SDLK_T SDLK_t
#define SDLK_U SDLK_u
#define SDLK_V SDLK_v
#define SDLK_W SDLK_w
#define SDLK_X SDLK_x
#define SDLK_Y SDLK_y
#define SDLK_Z SDLK_z
#define SDL_PIXELFORMAT_RGBA64_FLOAT SDL_PIXELFORMAT_ARGB8888         /* only chosen when HDR is on, which it never is here */
#define SDL_IOStream SDL_RWops
#define SDL_IOFromFile SDL_RWFromFile
#define SDL_IOFromConstMem SDL_RWFromConstMem
#define SDL_GetIOSize SDL_RWsize
#define SDL_CloseIO SDL_RWclose
#define SDL_IO_SEEK_SET RW_SEEK_SET
#define SDL_DestroySurface SDL_FreeSurface
#define SDL_Gamepad SDL_GameController
#define SDL_OpenGamepad SDL_GameControllerOpen
#define SDL_INIT_GAMEPAD SDL_INIT_GAMECONTROLLER
#define SDL_WINDOW_HIGH_PIXEL_DENSITY SDL_WINDOW_ALLOW_HIGHDPI
#define SDL_SCALEMODE_NEAREST SDL_ScaleModeNearest
#define SDL_SCALEMODE_LINEAR SDL_ScaleModeLinear
#define SDL_KMOD_ALT KMOD_ALT
#define SDL_KMOD_GUI KMOD_GUI
#define SDL_KMOD_CTRL KMOD_CTRL
#define SDL_LOGICAL_PRESENTATION_DISABLED 0
#define SDL_LOGICAL_PRESENTATION_LETTERBOX 1
#define SDL_LOGICAL_PRESENTATION_INTEGER_SCALE 2
#define SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK 0
/* SDL3's gamepad buttons keep SDL2's numbers: south/east/west/north are A/B/X/Y */
#define SDL_GAMEPAD_BUTTON_SOUTH SDL_CONTROLLER_BUTTON_A
#define SDL_GAMEPAD_BUTTON_EAST SDL_CONTROLLER_BUTTON_B
#define SDL_GAMEPAD_BUTTON_WEST SDL_CONTROLLER_BUTTON_X
#define SDL_GAMEPAD_BUTTON_NORTH SDL_CONTROLLER_BUTTON_Y
#define SDL_GAMEPAD_BUTTON_BACK SDL_CONTROLLER_BUTTON_BACK
#define SDL_GAMEPAD_BUTTON_GUIDE SDL_CONTROLLER_BUTTON_GUIDE
#define SDL_GAMEPAD_BUTTON_START SDL_CONTROLLER_BUTTON_START
#define SDL_GAMEPAD_BUTTON_LEFT_STICK SDL_CONTROLLER_BUTTON_LEFTSTICK
#define SDL_GAMEPAD_BUTTON_RIGHT_STICK SDL_CONTROLLER_BUTTON_RIGHTSTICK
#define SDL_GAMEPAD_BUTTON_LEFT_SHOULDER SDL_CONTROLLER_BUTTON_LEFTSHOULDER
#define SDL_GAMEPAD_BUTTON_RIGHT_SHOULDER SDL_CONTROLLER_BUTTON_RIGHTSHOULDER
#define SDL_GAMEPAD_BUTTON_DPAD_UP SDL_CONTROLLER_BUTTON_DPAD_UP
#define SDL_GAMEPAD_BUTTON_DPAD_DOWN SDL_CONTROLLER_BUTTON_DPAD_DOWN
#define SDL_GAMEPAD_BUTTON_DPAD_LEFT SDL_CONTROLLER_BUTTON_DPAD_LEFT
#define SDL_GAMEPAD_BUTTON_DPAD_RIGHT SDL_CONTROLLER_BUTTON_DPAD_RIGHT
#define SDL_GAMEPAD_BUTTON_COUNT SDL_CONTROLLER_BUTTON_MAX
#define SDL_GAMEPAD_AXIS_LEFTX SDL_CONTROLLER_AXIS_LEFTX
#define SDL_GAMEPAD_AXIS_LEFTY SDL_CONTROLLER_AXIS_LEFTY
#define SDL_GAMEPAD_AXIS_RIGHTX SDL_CONTROLLER_AXIS_RIGHTX
#define SDL_GAMEPAD_AXIS_RIGHTY SDL_CONTROLLER_AXIS_RIGHTY

/* the names SDL3 gives to calls that only lose an argument or change a return type */
#define SDL_GetKeyboardState(n) ((const bool *)SDL_GetKeyboardState(n))
#define SDL_GetScancodeFromKey(k, m) SDL_GetScancodeFromKey(k)
static inline void pnj_ShowCursor(void) { SDL_ShowCursor(SDL_ENABLE); }
static inline void pnj_HideCursor(void) { SDL_ShowCursor(SDL_DISABLE); }
#define SDL_ShowCursor() pnj_ShowCursor()
#define SDL_HideCursor() pnj_HideCursor()
#define SDL_SetRenderScale(r, x, y) SDL_RenderSetScale((r), (x), (y))
#define SDL_GetCurrentRenderOutputSize(r, w, h) SDL_GetRendererOutputSize((r), (w), (h))
#define SDL_SetRenderVSync(r, v) ((void)(r), (void)(v))                       /* the vsync flag is given when the renderer is made */
#define SDL_UpdateTexture(t, rc, px, pitch) (SDL_UpdateTexture(t, rc, px, pitch) == 0)
#define SDL_ConvertSurface(s, f) SDL_ConvertSurfaceFormat((s), (f), 0)
#define SDL_ReadU32LE(f, v) (*(v) = SDL_ReadLE32(f), true)
#define SDL_ReadU16LE(f, v) (*(v) = SDL_ReadLE16(f), true)
#define SDL_ReadIO(f, b, n) SDL_RWread((f), (b), 1, (n))
#define SDL_SeekIO(f, o, w) SDL_RWseek((f), (o), (w))
#define SDL_COLORSPACE_SRGB 0
#define SDL_COLORSPACE_SRGB_LINEAR 1

/* the pixel layout the shell hands to SDL_UpdateTexture is bytes R, G, B, A in memory; ABGR8888 is that on a little-endian CPU only */
#define SDL_PIXELFORMAT_ABGR8888 SDL_PIXELFORMAT_RGBA32

/* ---------- time ---------- */
static inline Uint64 pnj_GetTicks(void) { return SDL_GetTicks64(); }
#define SDL_GetTicks() pnj_GetTicks()

/* ---------- init ---------- */
static inline bool pnj_Init(Uint32 f) { return SDL_Init(f) == 0; }
static inline bool pnj_InitSubSystem(Uint32 f) { return SDL_InitSubSystem(f) == 0; }
#define SDL_Init(f) pnj_Init(f)
#define SDL_InitSubSystem(f) pnj_InitSubSystem(f)

/* ---------- window ---------- */
static inline SDL_Window *pnj_CreateWindow(const char *t, int w, int h, Uint32 f) { return SDL_CreateWindow(t, SDL_WINDOWPOS_UNDEFINED, SDL_WINDOWPOS_UNDEFINED, w, h, f); }
static inline bool pnj_SetWindowFullscreen(SDL_Window *w, bool on) { return SDL_SetWindowFullscreen(w, on ? SDL_WINDOW_FULLSCREEN_DESKTOP : 0) == 0; }
#define SDL_CreateWindow pnj_CreateWindow
#define SDL_SetWindowFullscreen(w, on) pnj_SetWindowFullscreen((w), (on))

/* ---------- renderer ---------- */
static inline SDL_Renderer *pnj_CreateRenderer(SDL_Window *w, const char *name) {
    if (name && !strcmp(name, "software")) return SDL_CreateRenderer(w, -1, SDL_RENDERER_SOFTWARE);
    SDL_Renderer *r = SDL_CreateRenderer(w, -1, SDL_RENDERER_ACCELERATED | SDL_RENDERER_PRESENTVSYNC);
    return r ? r : SDL_CreateRenderer(w, -1, 0);
}
static inline const char *pnj_GetRendererName(SDL_Renderer *r) { static SDL_RendererInfo ri; return SDL_GetRendererInfo(r, &ri) == 0 ? ri.name : "?"; }
static inline void pnj_SetRenderLogicalPresentation(SDL_Renderer *r, int w, int h, int mode) {
    SDL_RenderSetLogicalSize(r, w, h); SDL_RenderSetIntegerScale(r, mode == SDL_LOGICAL_PRESENTATION_INTEGER_SCALE ? SDL_TRUE : SDL_FALSE);
}
static inline bool pnj_SetRenderTarget(SDL_Renderer *r, SDL_Texture *t) { return SDL_SetRenderTarget(r, t) == 0; }
static inline bool pnj_RenderCoordinatesFromWindow(SDL_Renderer *r, float x, float y, float *lx, float *ly) { SDL_RenderWindowToLogical(r, (int)x, (int)y, lx, ly); return true; }
static inline void pnj_rect(const SDL_FRect *f, SDL_Rect *o) { o->x = (int)(f->x + 0.5f); o->y = (int)(f->y + 0.5f); o->w = (int)(f->w + 0.5f); o->h = (int)(f->h + 0.5f); }
static inline bool pnj_RenderTexture(SDL_Renderer *r, SDL_Texture *t, const SDL_FRect *src, const SDL_FRect *dst) {
    SDL_Rect s; if (src) pnj_rect(src, &s); return SDL_RenderCopyF(r, t, src ? &s : NULL, dst) == 0;
}
static inline bool pnj_RenderTextureRotated(SDL_Renderer *r, SDL_Texture *t, const SDL_FRect *src, const SDL_FRect *dst, double ang, const SDL_FPoint *c, SDL_RendererFlip fl) {
    SDL_Rect s; if (src) pnj_rect(src, &s); return SDL_RenderCopyExF(r, t, src ? &s : NULL, dst, ang, c, fl) == 0;
}
static inline bool pnj_RenderFillRect(SDL_Renderer *r, const SDL_FRect *f) { return SDL_RenderFillRectF(r, f) == 0; }
static inline bool pnj_RenderRect(SDL_Renderer *r, const SDL_FRect *f) { return SDL_RenderDrawRectF(r, f) == 0; }
static inline bool pnj_RenderLine(SDL_Renderer *r, float x1, float y1, float x2, float y2) { return SDL_RenderDrawLineF(r, x1, y1, x2, y2) == 0; }
static inline void pnj_SetRenderDrawColorFloat(SDL_Renderer *r, float R, float G, float B, float A) {
    SDL_SetRenderDrawColor(r, (Uint8)(R * 255.0f + 0.5f), (Uint8)(G * 255.0f + 0.5f), (Uint8)(B * 255.0f + 0.5f), (Uint8)(A * 255.0f + 0.5f));
}
static inline void pnj_SetTextureColorModFloat(SDL_Texture *t, float R, float G, float B) {
    R = R < 0 ? 0 : R > 1 ? 1 : R; G = G < 0 ? 0 : G > 1 ? 1 : G; B = B < 0 ? 0 : B > 1 ? 1 : B;      /* SDL2 colour mods stop at 1: no HDR here */
    SDL_SetTextureColorMod(t, (Uint8)(R * 255.0f + 0.5f), (Uint8)(G * 255.0f + 0.5f), (Uint8)(B * 255.0f + 0.5f));
}
static inline SDL_Surface *pnj_RenderReadPixels(SDL_Renderer *r, const SDL_Rect *rc) {
    int w = 0, h = 0; SDL_GetRendererOutputSize(r, &w, &h); (void)rc;
    SDL_Surface *s = SDL_CreateRGBSurfaceWithFormat(0, w, h, 32, SDL_PIXELFORMAT_ARGB8888);
    if (s && SDL_RenderReadPixels(r, NULL, SDL_PIXELFORMAT_ARGB8888, s->pixels, s->pitch) != 0) { SDL_FreeSurface(s); s = NULL; }
    return s;
}
#define SDL_CreateRenderer pnj_CreateRenderer
#define SDL_GetRendererName pnj_GetRendererName
#define SDL_SetRenderLogicalPresentation pnj_SetRenderLogicalPresentation
#define SDL_SetRenderTarget pnj_SetRenderTarget
#define SDL_RenderCoordinatesFromWindow pnj_RenderCoordinatesFromWindow
#define SDL_RenderTexture pnj_RenderTexture
#define SDL_RenderTextureRotated pnj_RenderTextureRotated
#define SDL_RenderFillRect pnj_RenderFillRect
#define SDL_RenderRect pnj_RenderRect
#define SDL_RenderLine pnj_RenderLine
#define SDL_SetRenderDrawColorFloat pnj_SetRenderDrawColorFloat
#define SDL_SetTextureColorModFloat pnj_SetTextureColorModFloat
#define SDL_RenderReadPixels pnj_RenderReadPixels

/* ---------- events ---------- */
enum {
    SDL_EVENT_QUIT = 0x100, SDL_EVENT_WILL_ENTER_BACKGROUND = 0x102, SDL_EVENT_DID_ENTER_FOREGROUND = 0x104,
    SDL_EVENT_WINDOW_FIRST = 0x202, SDL_EVENT_WINDOW_MINIMIZED = 0x205, SDL_EVENT_WINDOW_RESTORED = 0x207,
    SDL_EVENT_WINDOW_FOCUS_GAINED = 0x20e, SDL_EVENT_WINDOW_FOCUS_LOST = 0x20f, SDL_EVENT_WINDOW_LAST = 0x21f,
    SDL_EVENT_KEY_DOWN = 0x300, SDL_EVENT_KEY_UP = 0x301,
    SDL_EVENT_MOUSE_MOTION = 0x400, SDL_EVENT_MOUSE_BUTTON_DOWN = 0x401, SDL_EVENT_MOUSE_BUTTON_UP = 0x402,
    SDL_EVENT_GAMEPAD_AXIS_MOTION = 0x650, SDL_EVENT_GAMEPAD_BUTTON_DOWN = 0x651, SDL_EVENT_GAMEPAD_BUTTON_UP = 0x652, SDL_EVENT_GAMEPAD_ADDED = 0x653,
    SDL_EVENT_FINGER_DOWN = 0x700, SDL_EVENT_FINGER_UP = 0x701, SDL_EVENT_FINGER_MOTION = 0x702,
    SDL_EVENT_DROP_FILE = 0x1000
};
typedef union pnj_Event {
    Uint32 type;
    struct { Uint32 type; SDL_Keycode key; Uint16 mod; bool down, repeat; } key;
    struct { Uint32 type; SDL_JoystickID which; } gdevice;
    struct { Uint32 type; SDL_JoystickID which; Uint8 button; bool down; } gbutton;
    struct { Uint32 type; SDL_JoystickID which; Uint8 axis; Sint16 value; } gaxis;
    struct { Uint32 type; SDL_TouchID touchID; SDL_FingerID fingerID; float x, y, dx, dy, pressure; } tfinger;
    struct { Uint32 type; Uint32 which; Uint32 state; float x, y, xrel, yrel; } motion;
    struct { Uint32 type; Uint32 which; Uint8 button; bool down; float x, y; } button;
    struct { Uint32 type; const char *data; } drop;
} pnj_Event;
/* one SDL2 event turned into the SDL3 shape the shell reads; 0 when it is not one the shell uses */
static int pnj_xlate(const SDL_Event *s, pnj_Event *e) {
    memset(e, 0, sizeof *e);
    switch (s->type) {
    case SDL_QUIT: e->type = SDL_EVENT_QUIT; return 1;
    case SDL_APP_WILLENTERBACKGROUND: e->type = SDL_EVENT_WILL_ENTER_BACKGROUND; return 1;
    case SDL_APP_DIDENTERFOREGROUND: e->type = SDL_EVENT_DID_ENTER_FOREGROUND; return 1;
    case SDL_WINDOWEVENT:
        switch (s->window.event) {
        case SDL_WINDOWEVENT_FOCUS_LOST: e->type = SDL_EVENT_WINDOW_FOCUS_LOST; return 1;
        case SDL_WINDOWEVENT_FOCUS_GAINED: e->type = SDL_EVENT_WINDOW_FOCUS_GAINED; return 1;
        case SDL_WINDOWEVENT_MINIMIZED: e->type = SDL_EVENT_WINDOW_MINIMIZED; return 1;
        case SDL_WINDOWEVENT_RESTORED: e->type = SDL_EVENT_WINDOW_RESTORED; return 1;
        default: e->type = SDL_EVENT_WINDOW_FIRST; return 1;                   /* anything else about the window: the shell only needs to know it was one */
        }
    case SDL_KEYDOWN: case SDL_KEYUP:
        e->type = s->type == SDL_KEYDOWN ? SDL_EVENT_KEY_DOWN : SDL_EVENT_KEY_UP; e->key.key = s->key.keysym.sym; e->key.mod = s->key.keysym.mod;
        e->key.down = s->type == SDL_KEYDOWN; e->key.repeat = s->key.repeat != 0; return 1;
    case SDL_CONTROLLERDEVICEADDED: e->type = SDL_EVENT_GAMEPAD_ADDED; e->gdevice.which = s->cdevice.which; return 1;     /* a device index here, which SDL_OpenGamepad takes */
    case SDL_CONTROLLERBUTTONDOWN: case SDL_CONTROLLERBUTTONUP:
        e->type = s->type == SDL_CONTROLLERBUTTONDOWN ? SDL_EVENT_GAMEPAD_BUTTON_DOWN : SDL_EVENT_GAMEPAD_BUTTON_UP; e->gbutton.which = s->cbutton.which;
        e->gbutton.button = s->cbutton.button; e->gbutton.down = s->type == SDL_CONTROLLERBUTTONDOWN; return 1;
    case SDL_CONTROLLERAXISMOTION: e->type = SDL_EVENT_GAMEPAD_AXIS_MOTION; e->gaxis.which = s->caxis.which; e->gaxis.axis = s->caxis.axis; e->gaxis.value = s->caxis.value; return 1;
    case SDL_FINGERDOWN: case SDL_FINGERUP: case SDL_FINGERMOTION:
        e->type = s->type == SDL_FINGERDOWN ? SDL_EVENT_FINGER_DOWN : s->type == SDL_FINGERUP ? SDL_EVENT_FINGER_UP : SDL_EVENT_FINGER_MOTION;
        e->tfinger.touchID = s->tfinger.touchId; e->tfinger.fingerID = s->tfinger.fingerId; e->tfinger.x = s->tfinger.x; e->tfinger.y = s->tfinger.y; return 1;
    case SDL_MOUSEMOTION: e->type = SDL_EVENT_MOUSE_MOTION; e->motion.which = s->motion.which; e->motion.x = (float)s->motion.x; e->motion.y = (float)s->motion.y; return 1;
    case SDL_MOUSEBUTTONDOWN: case SDL_MOUSEBUTTONUP:
        e->type = s->type == SDL_MOUSEBUTTONDOWN ? SDL_EVENT_MOUSE_BUTTON_DOWN : SDL_EVENT_MOUSE_BUTTON_UP; e->button.which = s->button.which; e->button.button = s->button.button;
        e->button.x = (float)s->button.x; e->button.y = (float)s->button.y; return 1;
    case SDL_DROPFILE: e->type = SDL_EVENT_DROP_FILE; e->drop.data = s->drop.file; return 1;
    }
    return 0;
}
static bool pnj_PollEvent(pnj_Event *e) { SDL_Event s; while (SDL_PollEvent(&s)) if (pnj_xlate(&s, e)) return true; return false; }
static inline bool pnj_PushEvent(pnj_Event *e) {              /* the shell only pushes one kind: its Quit buttons */
    SDL_Event s; if (e->type != SDL_EVENT_QUIT) return false;
    SDL_zero(s); s.type = SDL_QUIT; return SDL_PushEvent(&s) > 0;
}
#define SDL_Event pnj_Event
#define SDL_PollEvent pnj_PollEvent
#define SDL_PushEvent pnj_PushEvent

/* ---------- game controllers ---------- */
static inline SDL_JoystickID *pnj_GetGamepads(int *count) {
    int n = SDL_NumJoysticks(), k = 0; SDL_JoystickID *ids = (SDL_JoystickID *)SDL_malloc(sizeof(SDL_JoystickID) * (size_t)(n > 0 ? n : 1));
    for (int i = 0; i < n; i++) if (SDL_IsGameController(i)) ids[k++] = i;                  /* device indices, as SDL_OpenGamepad wants them */
    if (count) *count = k;
    return ids;
}
#define SDL_GetGamepads pnj_GetGamepads

/* ---------- audio: SDL3's audio stream over SDL2's callback ---------- */
typedef struct { SDL_AudioFormat format; int channels; int freq; } pnj_AudioSpec;      /* SDL3's order: the shell fills it in with positional initialisers */
typedef struct pnj_AudioStream {
    SDL_AudioDeviceID dev; void (SDLCALL *cb)(void *, struct pnj_AudioStream *, int, int); void *ud; Uint8 *out; int cap, got;
} pnj_AudioStream;
#define SDL_AudioStream pnj_AudioStream
#define SDL_AUDIO_S16 AUDIO_S16SYS
#define SDL_AUDIO_S16LE AUDIO_S16SYS          /* pnj_LoadWAV_IO hands 16-bit sound back in the CPU's own byte order, so this is the layout the mixer wants */
static void SDLCALL pnj_audio_tramp(void *ud, Uint8 *out, int len) {
    pnj_AudioStream *s = (pnj_AudioStream *)ud; s->out = out; s->cap = len; s->got = 0;
    if (s->cb) s->cb(s->ud, s, len, len);
    if (s->got < len) memset(out + s->got, 0, (size_t)(len - s->got));
}
static inline pnj_AudioStream *pnj_OpenAudioDeviceStream(int dev, const pnj_AudioSpec *sp, void (SDLCALL *cb)(void *, pnj_AudioStream *, int, int), void *ud) {
    (void)dev; pnj_AudioStream *s = (pnj_AudioStream *)calloc(1, sizeof *s); if (!s) return NULL;
    s->cb = cb; s->ud = ud;
    struct SDL_AudioSpec want, have; SDL_zero(want); want.freq = sp->freq; want.format = sp->format; want.channels = (Uint8)sp->channels; want.samples = 1024;
    want.callback = pnj_audio_tramp; want.userdata = s;
    s->dev = SDL_OpenAudioDevice(NULL, 0, &want, &have, 0);
    if (!s->dev) { free(s); return NULL; }
    return s;
}
static inline bool pnj_PutAudioStreamData(pnj_AudioStream *s, const void *d, int n) {
    int room = s->cap - s->got; if (n > room) n = room;
    if (n > 0) { memcpy(s->out + s->got, d, (size_t)n); s->got += n; }
    return true;
}
static inline void pnj_LockAudioStream(pnj_AudioStream *s) { SDL_LockAudioDevice(s->dev); }
static inline void pnj_UnlockAudioStream(pnj_AudioStream *s) { SDL_UnlockAudioDevice(s->dev); }
static inline void pnj_ResumeAudioStreamDevice(pnj_AudioStream *s) { SDL_PauseAudioDevice(s->dev, 0); }
static inline void pnj_PauseAudioStreamDevice(pnj_AudioStream *s) { SDL_PauseAudioDevice(s->dev, 1); }
static inline SDL_AudioDeviceID pnj_GetAudioStreamDevice(pnj_AudioStream *s) { return s->dev; }
static inline bool pnj_LoadWAV_IO(SDL_RWops *rw, bool closeio, pnj_AudioSpec *spec, Uint8 **buf, Uint32 *len) {
    struct SDL_AudioSpec s2; if (!SDL_LoadWAV_RW(rw, closeio, &s2, buf, len)) return false;
    if (s2.format == AUDIO_S16LSB && SDL_BYTEORDER == SDL_BIG_ENDIAN) {                  /* the file is little-endian; the Wii U's CPU is not */
        Uint8 *p = *buf; for (Uint32 i = 0; i + 1 < *len; i += 2) { Uint8 t = p[i]; p[i] = p[i + 1]; p[i + 1] = t; }
        s2.format = AUDIO_S16MSB;
    }
    spec->format = s2.format; spec->channels = s2.channels; spec->freq = s2.freq;
    return true;
}
static inline bool pnj_ConvertAudioSamples(const pnj_AudioSpec *a, const Uint8 *src, int n, const pnj_AudioSpec *b, Uint8 **out, int *outn) {
    SDL_AudioCVT cvt; int need = SDL_BuildAudioCVT(&cvt, a->format, (Uint8)a->channels, a->freq, b->format, (Uint8)b->channels, b->freq);
    if (need < 0) return false;
    if (!need) { *out = (Uint8 *)SDL_malloc((size_t)n); if (!*out) return false; memcpy(*out, src, (size_t)n); *outn = n; return true; }
    cvt.len = n; cvt.buf = (Uint8 *)SDL_malloc((size_t)n * (size_t)cvt.len_mult); if (!cvt.buf) return false;
    memcpy(cvt.buf, src, (size_t)n);
    if (SDL_ConvertAudio(&cvt) != 0) { SDL_free(cvt.buf); return false; }
    *out = cvt.buf; *outn = cvt.len_cvt; return true;
}
#define SDL_AudioSpec pnj_AudioSpec
#define SDL_OpenAudioDeviceStream pnj_OpenAudioDeviceStream
#define SDL_PutAudioStreamData pnj_PutAudioStreamData
#define SDL_LockAudioStream pnj_LockAudioStream
#define SDL_UnlockAudioStream pnj_UnlockAudioStream
#define SDL_ResumeAudioStreamDevice pnj_ResumeAudioStreamDevice
#define SDL_PauseAudioStreamDevice pnj_PauseAudioStreamDevice
#define SDL_GetAudioStreamDevice pnj_GetAudioStreamDevice
#define SDL_LoadWAV_IO pnj_LoadWAV_IO
#define SDL_ConvertAudioSamples pnj_ConvertAudioSamples

/* ---------- GamePad motion (tilt steering) ---------- */
/* wiiu-sdl2 has no sensor support, and only one reader gets each VPADRead sample, so SDL's own call is wrapped (-Wl,--wrap,VPADRead in the
 * Makefile) and the accelerometer is copied as it goes by. */
#ifdef PNJ_WIIU_HOST
static inline int pnj_wiiu_accel(float *out) { (void)out; return 0; }
#else
#include <vpad/input.h>
static float pnj_vpad_acc[3]; static int pnj_vpad_seen;
int32_t __real_VPADRead(VPADChan chan, VPADStatus *buffers, uint32_t count, VPADReadError *error);
int32_t __wrap_VPADRead(VPADChan chan, VPADStatus *buffers, uint32_t count, VPADReadError *error);
int32_t __wrap_VPADRead(VPADChan chan, VPADStatus *buffers, uint32_t count, VPADReadError *error) {
    int32_t n = __real_VPADRead(chan, buffers, count, error);
    if (n > 0 && chan == VPAD_CHAN_0 && buffers) {      /* the accelerometer is at 0x1C of VPADStatus, in g (wut has spelled the field two ways) */
        memcpy(pnj_vpad_acc, (const char *)&buffers[0] + 0x1C, sizeof pnj_vpad_acc); pnj_vpad_seen = 1;
    }
    return n;
}
/* m/s^2 with x pointing the way Android reports it (pnj_tilt_from_accel). The sign has not been checked on a console: TILT FLIPPED reverses it. */
static inline int pnj_wiiu_accel(float *out) {
    if (!pnj_vpad_seen) return 0;
    out[0] = -pnj_vpad_acc[0] * 9.80665f; out[1] = 0; out[2] = 0; return 1;
}
#endif

#endif
