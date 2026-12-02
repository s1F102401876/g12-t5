import { render, screen, fireEvent } from "@testing-library/react";
import { AlertOverlay } from "@/components/Dashboard/AlertOverlay";

describe("AlertOverlay", () => {
  const mockAlerts = [
    {
      event: "FALL",
      room_id: "101",
      timestamp: Date.now() / 1000,
    },
    {
      event: "FALL",
      room_id: "102",
      timestamp: Date.now() / 1000 - 60,
    },
  ];

  const mockOnDismiss = jest.fn();

  beforeEach(() => {
    mockOnDismiss.mockClear();
  });

  it("renders nothing when no alerts", () => {
    const { container } = render(
      <AlertOverlay alerts={[]} onDismiss={mockOnDismiss} />
    );

    expect(container.firstChild).toBeNull();
  });

  it("renders alerts correctly", () => {
    render(<AlertOverlay alerts={mockAlerts} onDismiss={mockOnDismiss} />);

    expect(screen.getAllByText("⚠️ 転倒検知")).toHaveLength(2);
    expect(screen.getByText("101号室")).toBeInTheDocument();
    expect(screen.getByText("102号室")).toBeInTheDocument();
  });

  it("calls onDismiss when clicked", () => {
    render(<AlertOverlay alerts={mockAlerts} onDismiss={mockOnDismiss} />);

    const alertElements = screen.getAllByText("⚠️ 転倒検知");
    fireEvent.click(alertElements[0]);

    expect(mockOnDismiss).toHaveBeenCalledWith(0);
  });

  it("renders multiple alerts", () => {
    const manyAlerts = Array.from({ length: 5 }, (_, i) => ({
      event: "FALL",
      room_id: `${101 + i}`,
      timestamp: Date.now() / 1000 - i * 60,
    }));

    render(<AlertOverlay alerts={manyAlerts} onDismiss={mockOnDismiss} />);

    expect(screen.getByText("101号室")).toBeInTheDocument();
    expect(screen.getByText("105号室")).toBeInTheDocument();
  });
});
