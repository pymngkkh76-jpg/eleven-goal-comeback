import { beforeEach, expect, it, vi } from "vitest";
const rpc = vi.hoisted(() => ({ call: vi.fn() }));
vi.mock("./legends", () => ({ getDeviceId: () => "host-device" }));
vi.mock("./multiplayer.functions", () => ({
  rematchServer: rpc.call,
  createRoomServer: vi.fn(),
  joinRoomServer: vi.fn(),
  readRoomServer: vi.fn(),
  startDraftServer: vi.fn(),
  submitPickServer: vi.fn(),
}));
import { rematch, type Room } from "./multiplayer";
const room: Room = {
  id: "room",
  code: "ABC123",
  host_device: "host-device",
  host_name: "Host",
  guest_device: "guest-device",
  guest_name: "Guest",
  status: "completed",
  team_ids: [],
  started_at: null,
  mode: "ucl",
  generation: 2,
  rematch_requests: 3,
  rematch_request_id: "pending-request",
  rematch_requested_at: null,
};
beforeEach(() => rpc.call.mockReset());
it("sends the exact generation and pending token when accepting", async () => {
  rpc.call.mockResolvedValue({
    status: "ok",
    room: { ...room, generation: 3, status: "drafting", rematch_requests: 0 },
  });
  const result = await rematch(room, "accept");
  expect(rpc.call).toHaveBeenCalledWith({
    data: {
      room: "room",
      device: "host-device",
      generation: 2,
      action: "accept",
      request: "pending-request",
    },
  });
  expect(result.room?.generation).toBe(3);
  expect(result.room?.host_name).toBe("Host");
});
it("honors authoritative limit and stale errors without returning a reset room", async () => {
  for (const message of ["Three requests used.", "Request expired."]) {
    rpc.call.mockResolvedValue({ status: "error", message });
    expect(await rematch(room, "request")).toEqual({ error: message });
  }
});
