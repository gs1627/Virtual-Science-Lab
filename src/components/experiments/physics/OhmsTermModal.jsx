import TermExplanationModal from '../../../learning/TermExplanation/TermExplanationModal';
import { ohmsConfig } from '../../../learning/configs/ohmsConfig';

export default function OhmsTermModal({ activeTermKey, onClose }) {
  return (
    <TermExplanationModal
      activeTermKey={activeTermKey}
      onClose={onClose}
      terms={ohmsConfig.terms}
      applications={ohmsConfig.applications}
      laws={ohmsConfig.laws}
      title="Electrical Concepts Glossary"
      categoryLabel={ohmsConfig.categoryLabel}
      lawsTabLabel="Governing Laws"
    />
  );
}
