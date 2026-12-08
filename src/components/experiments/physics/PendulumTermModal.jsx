import TermExplanationModal from '../../../learning/TermExplanation/TermExplanationModal';
import { pendulumConfig } from '../../../learning/configs/pendulumConfig';

export default function PendulumTermModal({ activeTermKey, onClose }) {
  return (
    <TermExplanationModal
      activeTermKey={activeTermKey}
      onClose={onClose}
      terms={pendulumConfig.terms}
      applications={pendulumConfig.applications}
      laws={pendulumConfig.laws}
      title="Pendulum Mechanics Glossary"
      categoryLabel={pendulumConfig.categoryLabel}
      lawsTabLabel="Oscillation Laws"
    />
  );
}
