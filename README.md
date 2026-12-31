# Our little universe

## Preview on your computer
Double-click `index.html`.

## Make it yours
1. **Words:** edit `content.js`.
2. **Photos:** put them in `assets/photos/` and list them in `content.js`.
   Resize to about 1600px on the long side (under 500 KB each).
3. **Videos:** put them in `assets/videos/`. Use short MP4 (H.264), silent, under 5 MB.
   Add a still image for each as its poster. The frames are 4:5 portrait, so edges may be cropped.
4. **Colours and fonts:** top of `style.css`.

File names are case-sensitive on GitHub: `Photo-01.JPG` is not `photo-01.jpg`.

Remove location data from photos before uploading.

With ffmpeg installed, this shrinks a clip and removes sound and metadata:

    ffmpeg -i input.mov -an -vf "scale=720:-2" -c:v libx264 -crf 26 -pix_fmt yuv420p -map_metadata -1 -movflags +faststart memory-01.mp4

## Publish with GitHub Pages
1. Create a repository and upload the contents of this folder (`index.html` at the top level).
2. Settings → Pages → Deploy from a branch → `main`, `/ (root)` → Save.
3. Your link appears on that page after a minute or two.

## Before you share it
On a free GitHub account, Pages needs a **public** repository. Anyone can see the page,
the photos, the videos and the text, and copies may remain in the repository history
after you delete them. The `noindex` tag only asks search engines not to list the page.
Only upload what she would be comfortable having public.
