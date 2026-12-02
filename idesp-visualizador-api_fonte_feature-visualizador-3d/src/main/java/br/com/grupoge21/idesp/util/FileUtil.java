package br.com.grupoge21.idesp.util;

import br.com.grupoge21.idesp.enums.FileTypeEnum;
import br.com.grupoge21.idesp.exception.MapViewerBadRequestException;
import br.com.grupoge21.idesp.exception.MapViewerException;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.io.IOUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

@NoArgsConstructor(access = AccessLevel.PRIVATE)
@Slf4j
public class FileUtil {

    public static String getFileExtension(String fileName) {
        if (fileName == null || fileName.lastIndexOf(".") == -1) {
            return ""; // Se não houver extensão
        }
        return fileName.substring(fileName.lastIndexOf(".") + 1);
    }

    public static FileTypeEnum getFileTypeByExtension(MultipartFile file) {
        String originalFilename = file.getOriginalFilename();

        if (Objects.isNull(originalFilename) || !originalFilename.contains(".")) {
            throw new MapViewerException("Invalid file name: " + originalFilename);
        }

        String fileExtension = originalFilename.substring(originalFilename.lastIndexOf('.') + 1).toLowerCase();

        for (FileTypeEnum fileType : FileTypeEnum.values()) {
            if (fileType.getFileExtension().equalsIgnoreCase(fileExtension)) {
                return fileType;
            }
        }

        throw new MapViewerException("Unsupported file extension for file: " + originalFilename);
    }

    public static void validateFile(MultipartFile file, FileTypeEnum fileType) {
        if (file.isEmpty()) {
            throw new MapViewerException("O arquivo enviado está vazio.");
        }

        if (fileType.getMimeType().stream().noneMatch(mimeType -> Objects.equals(file.getContentType(), mimeType))) {
            throw new MapViewerException("Tipo de arquivo inválido. Tipo MIME esperado: " + fileType.getMimeType() +
                    ", mas recebido: " + file.getContentType());
        }
    }

    public static String findSHPFileName(String folderPath, FileTypeEnum fileTypeEnum) {
        File folder = new File(folderPath);
        File foundShpFile = null;

        if (!folder.exists() || !folder.isDirectory()) {
            throw new IllegalArgumentException("Invalid folder path provided.");
        }

        for (File file : Objects.requireNonNull(folder.listFiles())) {
            if (file.isFile() && file.getName().toLowerCase().endsWith("." + fileTypeEnum.getFileExtension())) {
                if (foundShpFile != null) {
                    throw new IllegalStateException("More than one .shp file found in the folder.");
                }
                foundShpFile = file;
            }
        }

        if (foundShpFile == null) {
            throw new IllegalStateException("No .shp file found in the folder.");
        }

        return foundShpFile.getName();
    }

    public static String extractShapefiles(MultipartFile zipFile) throws IOException {
        File tempDir = Files.createTempDirectory("shapefiles").toFile();

        try (ZipInputStream zis = new ZipInputStream(zipFile.getInputStream())) {
            ZipEntry entry;
            while ((entry = zis.getNextEntry()) != null) {
                File extractedFile = new File(tempDir, entry.getName());
                extractedFile.getParentFile().mkdirs();

                try (FileOutputStream fos = new FileOutputStream(extractedFile)) {
                    IOUtils.copy(zis, fos);
                }
            }
        }

        if (Objects.requireNonNull(tempDir.listFiles()).length > 0) {
            return tempDir.getAbsolutePath();
        } else {
            throw new IllegalArgumentException("No shapefiles found in the ZIP file!");
        }
    }

    public static void validadeZipSHP(MultipartFile multipartFile) throws IOException {
        try (ZipInputStream zipInputStream = new ZipInputStream(multipartFile.getInputStream())) {
            ZipEntry entry;
            int shpCount = 0;

            while ((entry = zipInputStream.getNextEntry()) != null) {
                if (!entry.isDirectory() && entry.getName().toLowerCase().endsWith("." + FileTypeEnum.SHP.getFileExtension())) {
                    shpCount++;
                }
            }

            if (shpCount != 1) {
                throw new IllegalArgumentException("Zip file does not contain exactly one .shp file");
            }
        }
    }

    public static void deleteFolder(File folder) throws IOException {
        if (folder == null) {
            throw new IllegalArgumentException("Folder cannot be null!");
        }

        if (!folder.isDirectory()) {
            throw new IllegalArgumentException("Provided path is not a directory!");
        }

        for (File file : Objects.requireNonNull(folder.listFiles())) {
            if (file.isFile()) {
                Files.delete(file.toPath());

            }
        }

        Files.delete(folder.toPath());
    }

    public static List<InputStream> extractKMLFiles(MultipartFile multipartFile) {
        List<InputStream> kmlFilesInputStreams = new ArrayList<>();

        try (InputStream inputStream = multipartFile.getInputStream();
             ZipInputStream zipInputStream = new ZipInputStream(inputStream)) {

            ZipEntry entry;

            while ((entry = zipInputStream.getNextEntry()) != null) {
                if (!entry.isDirectory() && isKMLFile(entry.getName())) {
                    ByteArrayOutputStream baos = new ByteArrayOutputStream();
                    IOUtils.copy(zipInputStream, baos);

                    InputStream kmlStream = new ByteArrayInputStream(baos.toByteArray());
                    kmlFilesInputStreams.add(kmlStream);
                }
            }
        } catch (IOException e) {
            log.error("Error occurred while extracting KML files from multipart file", e);
            throw new MapViewerBadRequestException("Error occurred while extracting KML files from multipart file");
        }

        return kmlFilesInputStreams;
    }

    private static boolean isKMLFile(String fileName) {
        return fileName.toLowerCase().endsWith(".kml");
    }

}
