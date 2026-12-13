"use client";

import dynamic from "next/dynamic";

/** MapLibre needs the browser, so it is loaded on the client only. */
const TaskMapLoader = dynamic(() => import("./TaskMap"), {
  ssr: false,
  loading: () => <div className="map map--loading" aria-hidden="true" />,
});

export default TaskMapLoader;
