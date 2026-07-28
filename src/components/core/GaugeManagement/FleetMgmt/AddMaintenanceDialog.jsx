import BaseDialog from '@/components/common/BaseDialog'
import ModalField from '@/components/common/ModalField'
import { Button } from '@/components/ui/button'
import { TECHNICIANS } from '@/modules/GaugeManagement/FleetOperations/gaugeManagementData'

export default function AddMaintenanceDialog({ isOpen, onClose, gauge, form, setForm, onSave }) {
  return (
    <BaseDialog
      isOpen={isOpen}
      onClose={onClose}
      title={`Add Maintenance Record — ${gauge?.id}`}
      footerContent={
        <>
          <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" onClick={onSave}>Save Record</Button>
        </>
      }
    >
      <ModalField label="Date" type="date" value={form.date} onChange={(v) => setForm((f) => ({ ...f, date: v }))} />
      <ModalField label="Type" type="select" options={['Routine Inspection', 'Calibration', 'Repair', 'Replacement', 'Emergency']} value={form.type} onChange={(v) => setForm((f) => ({ ...f, type: v }))} />
      <ModalField label="Technician" type="select" options={TECHNICIANS} value={form.technician} onChange={(v) => setForm((f) => ({ ...f, technician: v }))} />
      <ModalField label="Work done / Notes" type="textarea" value={form.notes} onChange={(v) => setForm((f) => ({ ...f, notes: v }))} />
      <ModalField label="Next scheduled visit" type="date" value={form.nextVisit} onChange={(v) => setForm((f) => ({ ...f, nextVisit: v }))} />
    </BaseDialog>
  )
}