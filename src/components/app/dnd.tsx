import { DndContext, MouseSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function AreaArrastar({ onMover, children }: { onMover: (itemId: string, destino: string) => void; children: ReactNode }) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
  );
  return (
    <DndContext sensors={sensors} onDragEnd={(e) => e.over && onMover(String(e.active.id), String(e.over.id))}>
      {children}
    </DndContext>
  );
}

export function Destino({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div ref={setNodeRef} className={cn(className, isOver && "ring-2 ring-primary bg-primary/10")}>
      {children}
    </div>
  );
}

export function Arrastavel({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id });
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined}
      className={cn("select-none [-webkit-touch-callout:none]", className, isDragging && "relative z-50 opacity-80 shadow-soft")}
    >
      {children}
    </div>
  );
}
