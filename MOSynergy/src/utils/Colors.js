export const getPriorityColors = (categoryColor) => {
  const colors = {
    Red: {
      outerColor: "bg-primary-moSlightRed",
      innerColor: "bg-primary-moSred",
      border: "border-primary-moSred",
      background: "bg-primary-moSlightRed",
    },
    Blue: {
      outerColor: "bg-primary-moSlightBlue",
      innerColor: "bg-primary-moSblue",
      border: "border-primary-moSblue",
      background: "bg-primary-moSlightBlue",
    },
    Teal: {
      outerColor: "bg-primary-moLightTeal",
      innerColor: "bg-primary-moTeal",
      border: "bg-primary-moTeal",
      background: "bg-primary-moLightTeal",
    },
    Voilet: {
      outerColor: "bg-primary-moLightVoilet",
      innerColor: "bg-primary-moVoilet",
      border: "bg-primary-moVoilet",
      background: "bg-primary-moLightVoilet",
    },
    Brown: {
      outerColor: "bg-primary-moLightBrown",
      innerColor: "bg-primary-moBrown",
      border: "border-primary-moBrown",
      background: "bg-primary-moLightBrown",
    },
    Green: {
      outerColor: "bg-primary-moSlightGreen",
      innerColor: "bg-primary-moSgreen",
      border: "border-primary-moSgreen",
      background: "bg-primary-moSlightGreen",
    },
    Purple: {
      outerColor: "bg-primary-moSlightPurple",
      innerColor: "bg-primary-moSDarkPurple",
      border: "border-primary-moSDarkPurple",
      background: "bg-primary-moSlightPurple",
    },
    Orange: {
      outerColor: "bg-primary-moSlightOrange",
      innerColor: "bg-primary-moSorange",
      border: "border-primary-moSorange",
      background: "bg-primary-moSlightOrange",
    },
    Yellow: {
      outerColor: "bg-primary-moYellowCardBackground",
      innerColor: "bg-primary-moYellowCard",
      border: "border-primary-moYellowCard",
      background: "bg-primary-moYellowCardBackground",
    },
    Pink: {
      outerColor: "bg-primary-moSpink",
      innerColor: "bg-primary-moSpink",
      border: "border-primary-moSpink",
      background: "bg-primary-moSlightPink",
    },
    Grey: {
      outerColor: "bg-primary-moSgrey",
      innerColor: "bg-primary-moSlightGrey",
      border: "border-primary-moSgrey",
      background: "bg-primary-moCardGrey",
    },
    Default: {
      outerColor: "bg-primary-mogrey",
      innerColor: "bg-primary-moSdarkGrey",
      border: "border-primary-moSdarkGrey",
    },
  };

  return colors[categoryColor] || colors.Default;
};

export const getEventTypeLabel = (eventType) => {
  const labels = {
    1: {
      text: "External",
      textColor: "text-primary-moSpurple",
      bgColor: "bg-primary-moExternalPurple",
    },
    2: {
      text: "Internal",
      textColor: "text-primary-moSblue",
      bgColor: "bg-primary-moSlightBlue",
    },
    3: {
      text: "Personal",
      textColor: "text-primary-moSgreen",
      bgColor: "bg-primary-moSlightGreen",
    },
  };
  return (
    labels[eventType] || {
      text: "Other",
      textColor: "text-primary-moSgrey",
      bgColor: "bg-primary-moSlightGrey",
    }
  );
};
