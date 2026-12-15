import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

export default function SegmentedControlOwnIndicator() {
  return (
    <SegmentedControl aria-label="Calendar view" defaultValue="week">
      {() => (
        <>
          <SegmentedControlIndicator followHover />
          <SegmentedControlItem value="day">Day</SegmentedControlItem>
          <SegmentedControlItem value="week">Week</SegmentedControlItem>
          <SegmentedControlItem value="month" disabled>
            Month
          </SegmentedControlItem>
          <SegmentedControlItem value="list">List</SegmentedControlItem>
        </>
      )}
    </SegmentedControl>
  )
}
