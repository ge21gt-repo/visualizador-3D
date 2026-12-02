const lower = (text: string) => text.toLowerCase();

export const BolderSelection = ({
  title,
  textFilter
}: {
  title: string;
  textFilter?: string;
}) => {
  if (!textFilter || !lower(title).includes(lower(textFilter))) return <>{title}</>;

  const split = lower(title).split(lower(textFilter));

  return (
    <>
      {split.map((t, i) => (
        <>
          {lower(t)}
          {i < split.length - 1 && (
            <b style={{ fontWeight: "800", color: "red" }}>
              {lower(textFilter)}
            </b>
          )}
        </>
      ))}
    </>
  );
};
