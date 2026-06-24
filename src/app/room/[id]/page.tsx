"use client";

import { useParams } from "next/navigation";
import { RoomView } from "@/components/room/RoomView";

export default function RoomPage() {
  const params = useParams<{ id: string }>();
  const roomId = (params?.id ?? "").toString();
  return <RoomView roomId={roomId} />;
}
