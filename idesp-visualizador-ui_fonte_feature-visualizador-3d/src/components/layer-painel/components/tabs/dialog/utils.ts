import { DialogType, GetComment } from "../../../../../service/dialogs/index.service";

export async function downloadGeoJson(
  dialogs: DialogType[],
  fileName: string = "dialogs.geojson",
) {


  const dialogWithComments = [];

  for (const dialog of dialogs) {
    const comments = await GetComment(dialog.id) ?? [];
    dialogWithComments.push({
      ...dialog,
      comments,
    });
  }
  const geoJson = {
    type: "FeatureCollection",
    features: dialogWithComments.map((dialog) => {
      const json = JSON.parse(dialog?.geoJson);
      return {
        ...json,
        properties: {
          ...json.properties,
          dislikes: dialog.numDislikes,
          likes: dialog.numLikes,
          title: dialog.title,
          autor: dialog.autor,
          email: dialog.email,
          createdAt: dialog.creation,
          lastModification: dialog.lastModification,
          description: dialog.description,
          comments: dialog.comments,
        },
      };
    }),
  };

  const blob = new Blob([JSON.stringify(geoJson)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  a.remove();
}
