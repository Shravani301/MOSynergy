export const getEnvironment = () => {
  if (
    window.location.href === "https://myzonebeta.motilaloswal.com/synergyui/"
  ) {
    return "UAT";
  }
  if (window.location.href === "https://mosynergy.motilaloswal.com/") {
    return "PROD";
  }
  return "DEV";
};
