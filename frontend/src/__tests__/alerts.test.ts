import { createLogEntry, DEFAULT_ROOMS } from "@/lib/alerts";

describe("alerts", () => {
  describe("createLogEntry", () => {
    it("should create a log entry from an alert event", () => {
      const alert = {
        event: "FALL",
        room_id: "101",
        timestamp: 1700000000,
      };
      const entry = createLogEntry(alert);
      expect(entry.roomId).toBe("101");
      expect(entry.event).toBe("FALL");
      expect(entry.timestamp).toBeTruthy();
    });
  });

  describe("DEFAULT_ROOMS", () => {
    it("should have rooms defined", () => {
      expect(DEFAULT_ROOMS.length).toBeGreaterThan(0);
    });

    it("should have room id and name", () => {
      DEFAULT_ROOMS.forEach((room) => {
        expect(room.id).toBeTruthy();
        expect(room.name).toBeTruthy();
        expect(room.hasAlert).toBe(false);
      });
    });
  });
});
