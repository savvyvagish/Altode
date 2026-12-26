import os, random, struct
width, height = 128, 128
pixels = bytearray(width * height)
for i in range(width * height):
    pixels[i] = random.randint(0, 255)
# This is a bit too raw, let's just use ffmpeg which is installed on this system.
