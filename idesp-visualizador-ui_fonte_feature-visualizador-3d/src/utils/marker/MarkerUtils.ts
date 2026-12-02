import baseImageUrl from './markers_default.png';
import shadowImageUrl from './markers_shadow.png';

const baseImage = new Image();
const shadowImage = new Image();

baseImage.src = baseImageUrl;
shadowImage.src = shadowImageUrl;

const extraMarkers = {
    size: [36, 46],
    shadowSize: [30, 42],
    margin: [3, 2],
    colors: ['red', 'orange-dark', 'orange', 'yellow', 'blue-dark', 'blue', 'cyan', 'purple', 'violet',
        'pink', 'green-dark', 'green', 'green-light', 'black'],
    shapes: ['circle', 'square', 'star', 'penta'],
    icons: [baseImageUrl, shadowImageUrl],
    images: [shadowImage, baseImage]
};

const getOffsets = (color: string, shape: string) => {
    return [
        -extraMarkers.colors.indexOf(color) * extraMarkers.size[0],
        -extraMarkers.shapes.indexOf(shape) * extraMarkers.size[1]
    ];
};

export const MarkerUtils = {
    extraMarkers: {
        ...extraMarkers,
        getOffsets,
        markerToDataUrl: ({ iconColor, iconShape }) => {
            if (MarkerUtils.extraMarkers.images) {
                let canvas = document.createElement('canvas');
                const margin = extraMarkers.margin;
                const size = extraMarkers.size;
                const width = size[0] - (margin[0] * 2);
                const height = size[1] - (margin[1] * 2);
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d")!;
                if (iconShape) {
                    const offSet = getOffsets(iconColor, iconShape);
                    ctx.drawImage(extraMarkers.images[0], 0, 0, width, height); // shadowImage
                    ctx.drawImage(extraMarkers.images[1], Math.abs(offSet[0]), Math.abs(offSet[1]), size[0], size[1], -margin[0], -margin[1], size[0], size[1]); // iconImage
                }
                const data = canvas.toDataURL("image/png");
                (canvas as unknown) = null;
                return data;
            }
            return null;
        },
        matches: (style, marker) => {
            return style.iconColor === marker.color && style.iconShape === marker.shape;
        },
        getStyle: (marker) => {
            return {
                iconColor: marker.color,
                iconShape: marker.shape
            };
        },
        makeThumbnail: (m, s) => ({
            backgroundImage: "url(" + extraMarkers.icons[0] + ")",
            width: extraMarkers.size[0] + "px",
            height: extraMarkers.size[1] + "px",
            backgroundPositionX: getOffsets(m, s)[0],
            backgroundPositionY: getOffsets(m, s)[1],
            cursor: "pointer"
        }),
        getGrid: () => {
            return extraMarkers.shapes.map((s) => ({
                name: s,
                markers: extraMarkers.colors.map((m) => ({
                    name: m,
                    width: extraMarkers.size[0],
                    height: extraMarkers.size[1],
                    offsets: getOffsets(m, s),
                    style: {
                        color: m,
                        shape: s
                    },
                    thumbnailStyle: MarkerUtils.extraMarkers.makeThumbnail(m, s)
                }))
            }));
        }
    },
};
