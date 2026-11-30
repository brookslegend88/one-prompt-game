#!/usr/bin/env python3
"""Orbit Hop video cards (PIL). Builds the still cards for video.mp4:
  card-a.png  — the one prompt
  card-b.png  — the agent codes (real lines from game/src/comet.js)
  card-d.png  — play it
  code-overlay.png — the referral code, typed into the end-card field
    (CODE env var, default XXXXXXXX; 62px JetBrains Mono Bold, ink #191419,
     left edge x210, vertically centred on y1271, per the press-kit README)
All 1080x1920. Run:  python3 video/make-cards.py [CODE]
"""
import os
import sys
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
BG = (7, 11, 26)
PANEL = (13, 21, 38)
PANEL_EDGE = (30, 44, 68)
WHITE = (234, 252, 255)
GOLD = (255, 215, 106)
CYAN = (143, 216, 239)
DIM = (143, 168, 192)
INK = (25, 20, 25)

DEJAVU = "/usr/share/fonts/truetype/dejavu/"
JB_MONO_BOLD = "/tmp/JetBrainsMono-Bold.ttf"


def font(name, size):
    return ImageFont.truetype(DEJAVU + name, size)


def wrap(draw, text, fnt, max_w):
    words = text.split()
    lines, cur = [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=fnt) <= max_w:
            cur = t
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def centre_text(draw, y, text, fnt, fill, spacing=0):
    w = draw.textlength(text, font=fnt)
    draw.text(((W - w) / 2, y), text, font=fnt, fill=fill)
    return y + fnt.size + spacing


def card_a():
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    f_label = font("DejaVuSans-Bold.ttf", 46)
    f_body = font("DejaVuSans.ttf", 54)
    f_foot = font("DejaVuSans-Bold.ttf", 42)
    y = 430
    d.text((90, y), "ONE PROMPT", font=f_label, fill=GOLD)
    y += 110
    prompt = ("Build a tiny one-button arcade game: a comet orbits a star \u2014 "
              "tap Space or click to hop to the next orbit, dodge the asteroids, "
              "collect the stardust, and see how many hops you can chain before you crash.")
    for line in wrap(d, prompt, f_body, 900):
        d.text((90, y), line, font=f_body, fill=WHITE)
        y += 78
    y += 60
    d.text((90, y), "\u2192 the agent builds it", font=f_foot, fill=CYAN)
    im.save("video/card-a.png")


def card_b():
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    f_label = font("DejaVuSans-Bold.ttf", 46)
    f_mono = font("DejaVuSansMono.ttf", 28)
    f_foot = font("DejaVuSans.ttf", 32)
    y = 400
    d.text((90, y), "THE AGENT CODES", font=f_label, fill=GOLD)
    # Real lines from game/src/comet.js (the hop function), verbatim.
    code = [
        "function hop(comet) {",
        "  if (comet.hopping) return false;",
        "  var next = (comet.ring + 1)",
        "    % CFG.rings.length;",
        "  comet.fromRadius = radiusOf(comet);",
        "  comet.ring = next;",
        "  comet.toRadius = CFG.rings[next];",
        "  comet.hopT = 0;",
        "  comet.hopping = true;",
        "  return true;",
        "}",
    ]
    # One long line is wrapped for display; the rest are verbatim.
    box_x0, box_y0 = 60, 560
    box_w = 960
    line_h = 42
    box_h = 40 + len(code) * line_h + 30
    d.rounded_rectangle([box_x0, box_y0, box_x0 + box_w, box_y0 + box_h],
                        radius=18, fill=PANEL, outline=PANEL_EDGE, width=2)
    cy = box_y0 + 28
    for line in code:
        d.text((box_x0 + 24, cy), line, font=f_mono, fill=WHITE)
        cy += line_h
    d.text((90, box_y0 + box_h + 50), "game/src/comet.js \u2014 real code, no edits",
           font=f_foot, fill=DIM)
    im.save("video/card-b.png")


def card_d():
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    f_title = font("DejaVuSans-Bold.ttf", 118)
    f_sub = font("DejaVuSans-Bold.ttf", 52)
    f_body = font("DejaVuSans.ttf", 44)
    f_dim = font("DejaVuSans.ttf", 36)
    y = 700
    y = centre_text(d, y, "ORBIT HOP", f_title, WHITE, spacing=30)
    y = centre_text(d, y + 20, "one button. one comet.", f_sub, GOLD, spacing=50)
    y = centre_text(d, y, "play it in your browser", f_body, WHITE, spacing=24)
    centre_text(d, y, "no install \u00b7 no network", f_dim, DIM)
    im.save("video/card-d.png")


def code_overlay(code):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    f_code = ImageFont.truetype(JB_MONO_BOLD, 62)
    # Press-kit README: code starts at the caret, x210, centred on y1271.
    d.text((210, 1271), code, font=f_code, fill=INK + (255,), anchor="lm")
    im.save("video/code-overlay.png")


if __name__ == "__main__":
    os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    code = sys.argv[1] if len(sys.argv) > 1 else os.environ.get("CODE", "XXXXXXXX")
    card_a()
    card_b()
    card_d()
    code_overlay(code)
    print("cards written: video/card-a.png video/card-b.png video/card-d.png "
          "video/code-overlay.png (code=%s)" % code)
