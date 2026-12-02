package br.com.grupoge21.idesp.util;

import br.com.grupoge21.idesp.exception.IdespException;
import lombok.extern.slf4j.Slf4j;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Objects;

@Slf4j
public class ImgUtil {

    private ImgUtil() {
    }

    public static String mergeImages(byte[]... imgs) throws IOException {
        try {
            List<BufferedImage> listaImgs = new ArrayList<>();

            for (byte[] i : imgs) {
                if (Objects.nonNull(i)) {
                    listaImgs.add(ImageIO.read(new ByteArrayInputStream(i)));
                }
            }

            BufferedImage mergedImage = new BufferedImage(listaImgs.get(0).getWidth(),
                    listaImgs.get(0).getHeight(), BufferedImage.TYPE_INT_ARGB);
            Graphics2D graphics = mergedImage.createGraphics();

            listaImgs.forEach(i -> graphics.drawImage(i, 0, 0, null));

            graphics.dispose();
            return imageToBase64(mergedImage);
        } catch (Exception e) {
        }
        return null;
    }

    private static String imageToBase64(BufferedImage image) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        ImageIO.write(image, "png", baos);
        byte[] imageBytes = baos.toByteArray();

        return Base64.getEncoder().encodeToString(imageBytes);
    }

    public static String imageToBase64(byte[] imageBytes) {
        return Base64.getEncoder().encodeToString(imageBytes);
    }

    public static List<Double> diminuirZoomBbox(List<Double> bbox, double fatorZoom) {
        List<Double> zoomedOutBbox = new ArrayList<>();
        try {
            double zoomedOutWidth = (bbox.get(2) - bbox.get(0)) * fatorZoom;
            double zoomedOutHeight = (bbox.get(3) - bbox.get(1)) * fatorZoom;

            double centerX = (bbox.get(2) + bbox.get(0)) / 2.0;
            double centerY = (bbox.get(3) + bbox.get(1)) / 2.0;

            double newBboxMinX = centerX - (zoomedOutWidth / 2.0);
            double newBboxMaxX = centerX + (zoomedOutWidth / 2.0);
            double newBboxMinY = centerY - (zoomedOutHeight / 2.0);
            double newBboxMaxY = centerY + (zoomedOutHeight / 2.0);


            zoomedOutBbox.add(newBboxMinX);
            zoomedOutBbox.add(newBboxMinY);
            zoomedOutBbox.add(newBboxMaxX);
            zoomedOutBbox.add(newBboxMaxY);
        } catch (Exception e) {
        }

        return zoomedOutBbox;
    }

}
