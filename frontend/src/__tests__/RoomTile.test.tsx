import { render, screen } from "@testing-library/react";
import { RoomTile } from "@/components/Dashboard/RoomTile";

describe("RoomTile", () => {
  const mockRoom = {
    id: "101",
    name: "101号室",
    hasAlert: false,
  };

  it("renders room information correctly", () => {
    render(<RoomTile room={mockRoom} />);

    expect(screen.getAllByText("101号室")).toHaveLength(2);
    expect(screen.getByText("カメラ未接続")).toBeInTheDocument();
  });

  it("renders alert state correctly", () => {
    const alertRoom = { ...mockRoom, hasAlert: true };
    render(<RoomTile room={alertRoom} />);

    expect(screen.getByText("転倒検知")).toBeInTheDocument();
  });

  it("applies correct styles for normal state", () => {
    const { container } = render(<RoomTile room={mockRoom} />);
    const card = container.firstChild;

    expect(card).not.toHaveClass("border-red-500");
  });

  it("applies correct styles for alert state", () => {
    const alertRoom = { ...mockRoom, hasAlert: true };
    const { container } = render(<RoomTile room={alertRoom} />);
    const card = container.firstChild;

    expect(card).toHaveClass("border-red-500");
  });
});
