import { KkFloorPlan } from '@furria/ui/KkFloorPlan';
import { KkPrintStage } from '@furria/ui/KkPrintStage';
import type { FC } from 'react';
import { useFreeDesignStage } from '../free-design-context';
import { CANVAS_LABEL } from '../free-design-copy';
import { ClothingFreeDesignArea } from './ClothingFreeDesignArea';

export const ClothingFreeDesignCanvas: FC = () => {
  const stage = useFreeDesignStage();
  const { canvas, article } = stage;
  const plate =
    article === null ? null : (
      <KkPrintStage.Plate
        silhouette={article.silhouette}
        colour={stage.colourHex}
        image={stage.photo}
        side={stage.side}
      />
    );
  const areas = stage.stageAreas.map((area) => (
    <ClothingFreeDesignArea key={area.view.area.printAreaId} area={area} />
  ));
  const selection =
    canvas.selection === null ? null : (
      <KkFloorPlan.Selection
        x={canvas.selection.x}
        y={canvas.selection.y}
        widthCm={canvas.selection.width}
        heightCm={canvas.selection.height}
        rotation={canvas.selection.rotation}
        resizable={canvas.selection.resizable}
        rotatable
      />
    );

  return (
    <KkFloorPlan
      label={CANVAS_LABEL}
      view={canvas.view}
      onViewChange={canvas.setView}
      grid={false}
      touch={stage.isTouch}
      onViewportResize={canvas.setSize}
      onPlanPointerDown={canvas.down}
      onPlanPointerMove={canvas.move}
      onPlanPointerUp={canvas.up}
      onPlanPointerCancel={canvas.cancel}
      onPlanPinchStart={canvas.pinchStart}
      onPlanPinchMove={canvas.pinchMove}
      onPlanPinchEnd={canvas.pinchEnd}
    >
      {plate}
      {areas}
      {selection}
    </KkFloorPlan>
  );
};
