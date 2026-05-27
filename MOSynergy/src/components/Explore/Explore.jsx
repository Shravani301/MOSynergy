import { React, useState } from "react";
import ExploreHeader from "./ExploreHeader/ExploreHeader";
import ExploreContent from "./ExploreContent/ExploreContent";

const Explore = () => {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => {
    setRefreshKey((prevKey) => prevKey + 1);
  };

  return (
    <div>
      <ExploreHeader refreshKey={refreshKey} />
      <ExploreContent handleRefresh={handleRefresh} />
    </div>
  );
};

export default Explore;
