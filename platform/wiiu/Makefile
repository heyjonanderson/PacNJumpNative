# Wii U build: devkitPPC + wut + wiiu-sdl2, packed as a .wuhb for Aroma. `make -C platform/wiiu` with DEVKITPRO set.
# The shell is one translation unit (platform/sdl/main.c) and sees SDL2 through platform/wiiu/wiiu_sdl.h.
ifeq ($(strip $(DEVKITPRO)),)
$(error "DEVKITPRO is not set")
endif
export PATH := $(DEVKITPRO)/devkitPPC/bin:$(DEVKITPRO)/tools/bin:$(PATH)

ROOT     := $(CURDIR)/../..
BUILD    := build
PORTLIBS := $(DEVKITPRO)/portlibs/wiiu $(DEVKITPRO)/portlibs/ppc

# no -ffp-contract: the core must give the same numbers as every other build (tools/ppc_parity.c checks it)
CFLAGS   := -std=gnu99 -O2 -ffp-contract=off -Wall -Wno-unused -Wno-misleading-indentation -Wno-format-truncation \
            -mcpu=750 -meabi -mhard-float -ffunction-sections -fdata-sections \
            -D__WIIU__ -D__WUT__ -DPNJ_WIIU \
            -I$(ROOT)/core -I$(ROOT)/third_party/stb $(foreach p,$(PORTLIBS),-I$(p)/include) -I$(DEVKITPRO)/wut/include
LDFLAGS  := -specs=$(DEVKITPRO)/wut/share/wut.specs -Wl,-Map,$(BUILD)/pnj.map -Wl,--wrap,VPADRead $(foreach p,$(PORTLIBS),-L$(p)/lib) -L$(DEVKITPRO)/wut/lib
LIBS     := -lSDL2 -lwut -lm

all: $(BUILD)/pacnjump.wuhb

$(BUILD):
	mkdir -p $@

$(BUILD)/pnj.elf: $(ROOT)/platform/sdl/main.c $(ROOT)/platform/sdl/menus.h $(ROOT)/platform/sdl/audio.h $(ROOT)/platform/sdl/pack.h \
                  $(ROOT)/platform/wiiu/wiiu_sdl.h $(ROOT)/core/pnj_core.c | $(BUILD)
	powerpc-eabi-gcc $(CFLAGS) $(ROOT)/platform/sdl/main.c $(ROOT)/core/pnj_core.c -o $@ $(LDFLAGS) $(LIBS)

$(BUILD)/pacnjump.rpx: $(BUILD)/pnj.elf
	elf2rpl $< $@

$(BUILD)/pacnjump.wuhb: $(BUILD)/pacnjump.rpx
	wuhbtool $< $@ --name="Pac'N-Jump" --short-name="Pac'N-Jump" --author="Jon Anderson" --icon=../../packaging/wiiu/icon.png --tv-image=../../packaging/wiiu/tv.png --drc-image=../../packaging/wiiu/drc.png

clean:
	rm -rf $(BUILD)
.PHONY: all clean
