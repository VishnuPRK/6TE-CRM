import { Package } from 'lucide-react';
import { Button, Card, EmptyState } from '@/components/ui';
import { inr, quantity, rateLabel } from '@/lib/format';
import { sum } from '@/store/selectors';

/** rows from workMaterials(): estimated vs used per material. */
export function WorkMaterialsCard({ rows, onRecordUse, onMove, onAddEstimate }) {
  return (
    <Card
      title="Materials, estimated and used"
      action={
        <div className="btn-row">
          <Button size="sm" onClick={onRecordUse}>
            Record use
          </Button>
          <Button size="sm" onClick={onMove}>
            Move material
          </Button>
        </div>
      }
    >
      {rows.length ? (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Material</th>
                <th>Rate</th>
                <th className="num">Estimated</th>
                <th className="num">Used</th>
                <th className="num">Remaining</th>
                <th className="num">Estimated cost</th>
                <th className="num">Used cost</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const over = r.remaining < 0;
                return (
                  <tr key={r.material.id}>
                    <td className="strong">{r.material.name}</td>
                    <td className="nowrap">{rateLabel(r.material)}</td>
                    <td className="num">{quantity(r.estimated, r.material.unit)}</td>
                    <td className="num">{quantity(r.used, r.material.unit)}</td>
                    <td className={`num ${over ? 'text-danger strong' : ''}`}>
                      {over ? `${quantity(-r.remaining, r.material.unit)} over` : quantity(r.remaining, r.material.unit)}
                    </td>
                    <td className="num">{inr(r.estimatedCost)}</td>
                    <td className="num">{inr(r.usedCost)}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={5}>Total</td>
                <td className="num">{inr(sum(rows, 'estimatedCost'))}</td>
                <td className="num">{inr(sum(rows, 'usedCost'))}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      ) : (
        <EmptyState icon={Package} title="No materials planned" action={<Button onClick={onAddEstimate}>Add material</Button>}>
          Add the materials this work needs to compare estimates with what gets used.
        </EmptyState>
      )}
    </Card>
  );
}
