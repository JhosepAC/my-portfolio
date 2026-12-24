import { lazy, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { X, Download, ExternalLink } from 'lucide-react';
import useIsMobile from '../../hooks/useIsMobile';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import './CertificateModal.css';

const CertificatePdfViewer = lazy(() => import('./CertificatePdfViewer.jsx'));

const CertificateModal = ({ isOpen, onClose, certificateUrl, title }) => {
    const { t } = useTranslation();
    const isMobile = useIsMobile();
    const dialogRef = useDialogA11y(isOpen, onClose);

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <m.div
                    className="modal-overlay"
                    onClick={onClose}
                    initial={{opacity: 0}}
                    animate={{opacity: 1}}
                    exit={{opacity: 0, transition: {duration: 0.15}}}
                    transition={{duration: 0.25, ease: 'easeOut'}}
                >
                    <m.div
                        ref={dialogRef}
                        tabIndex={-1}
                        className="modal-content"
                        role="dialog"
                        aria-modal="true"
                        aria-label={title}
                        onClick={(e) => e.stopPropagation()}
                        initial={{opacity: 0, scale: 0.98, y: 12}}
                        animate={{opacity: 1, scale: 1, y: 0}}
                        exit={{opacity: 0, scale: 0.985, y: 6, transition: {duration: 0.15}}}
                        transition={{duration: 0.24, ease: 'easeOut'}}
                    >
                        <div className="modal-header">
                            <div className="header-info">
                                <h3>{title}</h3>
                            </div>
                            <div className="modal-actions">
                                <a
                                    href={certificateUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title={t('education.openInNewTab')}
                                    aria-label={t('education.openInNewTab')}
                                    className="action-btn"
                                >
                                    <ExternalLink size={20} aria-hidden="true" />
                                </a>
                                <a
                                    href={certificateUrl}
                                    download
                                    title={t('education.download')}
                                    aria-label={t('education.download')}
                                    className="action-btn"
                                >
                                    <Download size={20} aria-hidden="true" />
                                </a>
                                <button type="button" onClick={onClose} className="close-btn" title={t('education.close')} aria-label={t('education.close')}>
                                    <X size={24} aria-hidden="true" />
                                </button>
                            </div>
                        </div>
                        <div className="modal-body">
                            {isMobile ? (
                                <Suspense fallback={<div className="pdf-loading">{t('education.loading')}</div>}>
                                    <CertificatePdfViewer file={certificateUrl} />
                                </Suspense>
                            ) : (
                                <iframe
                                    src={`${certificateUrl}#toolbar=0&navpanes=0`}
                                    title={title}
                                    width="100%"
                                    height="100%"
                                    style={{ border: 0 }}
                                />
                            )}
                        </div>
                    </m.div>
                </m.div>
            )}
        </AnimatePresence>,
        document.body
    );
};

export default CertificateModal;