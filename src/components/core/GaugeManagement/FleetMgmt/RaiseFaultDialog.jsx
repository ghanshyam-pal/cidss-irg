import BaseDialog from '@/components/common/BaseDialog'
import ModalField from '@/components/common/ModalField'
import { InfoRow } from '@/components/common/Panel'
import { Button } from '@/components/ui/button'
import { FAULT_TYPES } from '@/modules/GaugeManagement/FleetOperations/gaugeManagementData'

export default function RaiseFaultDialog({ isOpen, onClose, gauge, form, setForm, onSubmit }) {
  return (
    <BaseDialog
      isOpen={isOpen}
      onClose={onClose}
      title={`Raise Fault Report — ${gauge?.id}`}
      footerContent={
        <>
          <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button variant="destructive" className="flex-1" onClick={onSubmit}>Submit Fault Report</Button>
        </>
      }
    >
      <div style={{ padding: '8px 10px', background: '#f8fafc', borderRadius: 7, marginBottom: 12, fontSize: 11.5 }}>
        <InfoRow k="Station" v={gauge?.name} />
        <InfoRow k="Basin" v={gauge?.basin} />
        <InfoRow k="Current status" v={gauge?.status} />
      </div>
      <ModalField label="Fault type" type="select" options={FAULT_TYPES} value={form.type || 'Offline'} onChange={(v) => setForm((f) => ({ ...f, type: v }))} />
      <ModalField label="Priority" type="select" options={['Low', 'Medium', 'High', 'Critical']} value={form.priority} onChange={(v) => setForm((f) => ({ ...f, priority: v }))} />
      <ModalField label="Description" type="textarea" value={form.description} onChange={(v) => setForm((f) => ({ ...f, description: v }))} />
    </BaseDialog>
  )
}