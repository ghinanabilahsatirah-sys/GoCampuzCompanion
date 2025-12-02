import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Bus, Clock, Navigation, RefreshCw, Wifi, WifiOff } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Bus as BusType } from "@shared/schema";
import { useEffect, useState, useRef } from "react";

const busIcon = new L.Icon({
  iconUrl: "data:image/svg+xml;base64," + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="#22c55e" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M8 6v6"/>
      <path d="M15 6v6"/>
      <path d="M2 12h19.6"/>
      <path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/>
      <circle cx="7" cy="18" r="2"/>
      <path d="M9 18h5"/>
      <circle cx="16" cy="18" r="2"/>
    </svg>
  `),
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

const busIconOffline = new L.Icon({
  iconUrl: "data:image/svg+xml;base64," + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="#6b7280" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M8 6v6"/>
      <path d="M15 6v6"/>
      <path d="M2 12h19.6"/>
      <path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/>
      <circle cx="7" cy="18" r="2"/>
      <path d="M9 18h5"/>
      <circle cx="16" cy="18" r="2"/>
    </svg>
  `),
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

const enRouteIcon = new L.Icon({
  iconUrl: "data:image/svg+xml;base64," + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="#3b82f6" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M8 6v6"/>
      <path d="M15 6v6"/>
      <path d="M2 12h19.6"/>
      <path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/>
      <circle cx="7" cy="18" r="2"/>
      <path d="M9 18h5"/>
      <circle cx="16" cy="18" r="2"/>
    </svg>
  `),
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

function BusMarker({ bus }: { bus: BusType }) {
  if (!bus.latitude || !bus.longitude) return null;
  
  const icon = bus.status === "en-route" ? enRouteIcon : bus.isAvailable ? busIcon : busIconOffline;
  
  return (
    <Marker position={[bus.latitude, bus.longitude]} icon={icon}>
      <Popup>
        <div className="p-2">
          <h3 className="font-bold text-lg">{bus.code}</h3>
          <p className="text-sm text-muted-foreground">{bus.name}</p>
          <div className="mt-2 space-y-1">
            <p className="text-sm flex items-center gap-1">
              <Navigation className="h-3 w-3" />
              {bus.currentRoute || "Tidak ada rute aktif"}
            </p>
            <p className="text-sm flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Update: {bus.lastLocationUpdate ? new Date(bus.lastLocationUpdate).toLocaleTimeString("id-ID") : "-"}
            </p>
          </div>
        </div>
      </Popup>
    </Marker>
  );
}

function BusList({ buses, selectedBus, onSelectBus }: { 
  buses: BusType[]; 
  selectedBus: string | null;
  onSelectBus: (id: string | null) => void;
}) {
  return (
    <div className="space-y-2">
      {buses.map((bus) => (
        <Card 
          key={bus.id} 
          className={`cursor-pointer transition-all hover-elevate ${selectedBus === bus.id ? "ring-2 ring-primary" : ""}`}
          onClick={() => onSelectBus(selectedBus === bus.id ? null : bus.id)}
          data-testid={`bus-card-${bus.code}`}
        >
          <CardContent className="p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${bus.isAvailable ? "bg-green-100 dark:bg-green-900" : "bg-gray-100 dark:bg-gray-800"}`}>
                  <Bus className={`h-4 w-4 ${bus.isAvailable ? "text-green-600 dark:text-green-400" : "text-gray-500"}`} />
                </div>
                <div>
                  <p className="font-medium">{bus.code}</p>
                  <p className="text-xs text-muted-foreground">{bus.name}</p>
                </div>
              </div>
              <Badge variant={bus.status === "en-route" ? "default" : bus.isAvailable ? "secondary" : "outline"}>
                {bus.status === "en-route" ? "En Route" : bus.status === "available" ? "Tersedia" : bus.status === "maintenance" ? "Perawatan" : "Off Duty"}
              </Badge>
            </div>
            {bus.currentRoute && (
              <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" />
                {bus.currentRoute}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function Tracking() {
  const [selectedBus, setSelectedBus] = useState<string | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([-6.8915, 107.6107]);
  const [wsConnected, setWsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const queryClient = useQueryClient();

  const { data: buses, isLoading, refetch } = useQuery<BusType[]>({
    queryKey: ["/api/buses"],
    refetchInterval: 10000,
  });

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws/tracking`;
    
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("WebSocket connected");
      setWsConnected(true);
    };

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === "bus_locations") {
        queryClient.setQueryData(["/api/buses"], (oldData: BusType[] | undefined) => {
          if (!oldData) return oldData;
          return oldData.map(bus => {
            const updated = message.data.find((b: any) => b.id === bus.id);
            if (updated) {
              return { ...bus, ...updated };
            }
            return bus;
          });
        });
      }
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected");
      setWsConnected(false);
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
      setWsConnected(false);
    };

    return () => {
      ws.close();
    };
  }, [queryClient]);

  const activeBuses = buses?.filter((b) => b.latitude && b.longitude) || [];
  const availableCount = buses?.filter((b) => b.isAvailable).length || 0;
  const enRouteCount = buses?.filter((b) => b.status === "en-route").length || 0;

  useEffect(() => {
    if (selectedBus && buses) {
      const bus = buses.find((b) => b.id === selectedBus);
      if (bus?.latitude && bus?.longitude) {
        setMapCenter([bus.latitude, bus.longitude]);
      }
    }
  }, [selectedBus, buses]);

  if (isLoading) {
    return (
      <div className="p-4 space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <Skeleton className="h-[500px] w-full rounded-lg" />
          </div>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Pelacakan Bus Live</h1>
          <p className="text-muted-foreground">Pantau lokasi bus kampus secara real-time</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={wsConnected ? "default" : "outline"} className="gap-1" data-testid="status-websocket">
            {wsConnected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            {wsConnected ? "Live" : "Offline"}
          </Badge>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => refetch()}
            data-testid="button-refresh-map"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-full bg-green-100 dark:bg-green-900">
              <Bus className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-available-count">{availableCount}</p>
              <p className="text-xs text-muted-foreground">Bus Tersedia</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900">
              <Navigation className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-enroute-count">{enRouteCount}</p>
              <p className="text-xs text-muted-foreground">Sedang Jalan</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-full bg-purple-100 dark:bg-purple-900">
              <MapPin className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-tracking-count">{activeBuses.length}</p>
              <p className="text-xs text-muted-foreground">Terlacak GPS</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Peta Lokasi Bus
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-[500px] rounded-b-lg overflow-hidden" data-testid="map-container">
              <MapContainer
                center={mapCenter}
                zoom={15}
                style={{ height: "100%", width: "100%" }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapUpdater center={mapCenter} />
                {activeBuses.map((bus) => (
                  <BusMarker key={bus.id} bus={bus} />
                ))}
              </MapContainer>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Bus className="h-5 w-5" />
                Daftar Bus
              </CardTitle>
            </CardHeader>
            <CardContent className="max-h-[450px] overflow-y-auto">
              {buses && <BusList buses={buses} selectedBus={selectedBus} onSelectBus={setSelectedBus} />}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-6 flex-wrap text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-green-500" />
              <span>Tersedia</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-blue-500" />
              <span>Sedang Jalan (En Route)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-gray-500" />
              <span>Tidak Aktif</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
