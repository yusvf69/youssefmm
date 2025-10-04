import { PointsDisplay } from '../PointsDisplay';

export default function PointsDisplayExample() {
  return (
    <div className="p-6 bg-background max-w-md">
      <PointsDisplay
        totalPoints={1850}
        level={5}
        nextLevelPoints={2000}
        badges={['محترف المهام', 'مدير مالي', '7 أيام متتالية']}
      />
    </div>
  );
}
