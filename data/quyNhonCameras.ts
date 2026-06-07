export type CameraHealth = "online" | "busy" | "attention";

export type QuyNhonCamera = {
  id: string;
  name: string;
  road: string;
  lat: number;
  lng: number;
  health: CameraHealth;
  district: string;
  snapshotUrl: string;
  refreshSeconds: number;
  note: string;
};

export const quyNhonCameras: QuyNhonCamera[] = [
  {
    id: "QN-CAM-001",
    name: "Ngã 5 Lê Lợi – Trần Cao Vân – Nguyễn Huệ",
    road: "City-centre five-way junction",
    lat: 13.7759,
    lng: 109.2247,
    health: "busy",
    district: "Quy Nhơn centre",
    snapshotUrl: "https://binhdinh.ttgt.vn/api/cameras/61ea7e1fde030100170aff08/snapshot",
    refreshSeconds: 10,
    note: "Actual Bình Định traffic camera snapshot feed. The app refreshes it like a lightweight live stream.",
  },
  {
    id: "QN-CAM-002",
    name: "Nguyễn Tất Thành – Trần Thị Kỷ",
    road: "Wide signalised intersection",
    lat: 13.7706,
    lng: 109.2254,
    health: "online",
    district: "Nguyễn Tất Thành corridor",
    snapshotUrl: "https://binhdinh.ttgt.vn/api/cameras/6082b8576f2d7ff81efa3bd5/snapshot",
    refreshSeconds: 10,
    note: "Useful for testing stop-line and motorbike/car detection.",
  },
  {
    id: "QN-CAM-003",
    name: "Mai Xuân Thưởng – Lê Lợi",
    road: "Urban intersection near bus and motorbike flow",
    lat: 13.7767,
    lng: 109.2215,
    health: "attention",
    district: "Old centre",
    snapshotUrl: "https://binhdinh.ttgt.vn/api/cameras/61ea822ede030100170aff1a/snapshot",
    refreshSeconds: 10,
    note: "Good for crowded motorbike scenes and bus/pedestrian context.",
  },
  {
    id: "QN-CAM-004",
    name: "Ngã 3 Tây Sơn – An Dương Vương",
    road: "Tourism and coastal access route",
    lat: 13.7539,
    lng: 109.2164,
    health: "online",
    district: "South Quy Nhơn",
    snapshotUrl: "https://binhdinh.ttgt.vn/api/cameras/61ea7f37de030100170aff0c/snapshot",
    refreshSeconds: 10,
    note: "Useful for testing low-density monitoring and normal traffic state.",
  },
  {
    id: "QN-CAM-005",
    name: "Vòng xuyến cuối đường Xuân Diệu",
    road: "Coastal roundabout near Mũi Tấn",
    lat: 13.7748,
    lng: 109.2358,
    health: "online",
    district: "Coastal tourism route",
    snapshotUrl: "https://binhdinh.ttgt.vn/api/cameras/6082b8576f2d7ff81efa3bb7/snapshot",
    refreshSeconds: 10,
    note: "Coastal roundabout monitoring camera.",
  },
];
