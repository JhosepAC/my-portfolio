import { createPortal } from 'react-dom';
import { AnimatePresence, m } from 'motion/react';
import { X, ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import './CertificateImageViewer.css';

const CertificateImageViewer = ({ isOpen, onClose, imageSrc, title, onOpenModal }) => {
    const { t } = useTranslation();
    const dialogRef = useDialogA11y(isOpen, onClose);

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <m.div
                    className="cert-image-overlay"
                    onClick={onClose}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: {duration: 0.15} }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                >
                    <m.div
                        ref={dialogRef}
                        tabIndex={-1}
                        className="cert-image-content"
                        role="dialog"
                        aria-modal="true"
                        aria-label={title}
                        onClick={(e) => e.stopPropagation()}
                        initial={{ opacity: 0, scale: 0.97, y: 12 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.985, y: 5, transition: {duration: 0.15} }}
                        transition={{ duration: 0.24, ease: 'easeOut' }}
                    >
                        <div className="cert-image-header">
                            <h3>{title}</h3>
                            <button type="button" onClick={onClose} className="cert-image-close" aria-label={t('caseStudy.close')}>
                                <X size={20} aria-hidden="true" />
                            </button>
                        </div>

                        <div className="cert-image-body">
                            <img src={imageSrc} alt={title} className="cert-image-img" loading="lazy" />
                        </div>

                        <div className="cert-image-footer">
                            <button
                                type="button"
                                className="cert-image-modal-btn"
                                onClick={() => {
                                    onClose();
                                    // slight delay to allow exit animation before opening modal
                                    setTimeout(() => onOpenModal(), 180);
                                }}
                            >
                                <ExternalLink size={16} aria-hidden="true" />
                                <span>{t('education.openAsModal')}</span>
                            </button>
                        </div>
                    </m.div>
                </m.div>
            )}
        </AnimatePresence>,
        document.body
    );
};

export default CertificateImageViewer;
