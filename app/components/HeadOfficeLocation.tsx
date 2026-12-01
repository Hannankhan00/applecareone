'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import styles from './HeadOfficeLocation.module.css';
import InteractiveButton from './InteractiveButton';

export default function HeadOfficeLocation() {
    const [mapType, setMapType] = useState<'map' | 'satellite'>('map');

    // Google Maps Embed URL for 24 Greek Street, Stockport
    const baseMapSrc = "https://www.google.com/maps?q=24+Greek+Street,+Stockport+SK3+8AB,+United+Kingdom&output=embed";

    const mapSrc = mapType === 'satellite'
        ? baseMapSrc + '&t=k'
        : baseMapSrc;

    const directionsUrl = "https://www.google.com/maps/dir/?api=1&destination=24+Greek+Street,+Stockport+SK3+8AB,+United+Kingdom";

    return (
        <section className={styles.section}>
            {/* Header: Title, Address, and Action Button */}
            <motion.div
                className={styles.header}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
            >
                <div className={styles.headerContent}>
                    <h2 className={styles.title}>Head Office</h2>
                    <p className={styles.address}>
                        Apple Care One, 24 Greek Street,<br />
                        Stockport, SK3 8AB, United Kingdom
                    </p>
                </div>
                <div className={styles.buttonWrapper}>
                    <InteractiveButton
                        text="Get Directions"
                        href={directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.directionsButton}
                    />
                </div>
            </motion.div>

            {/* Map Container */}
            <motion.div
                className={styles.mapContainer}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
            >
                {/* Custom Map Controls */}
                <div className={styles.mapControls}>
                    <button
                        className={`${styles.controlButton} ${mapType === 'map' ? styles.active : ''}`}
                        onClick={() => setMapType('map')}
                    >
                        Map
                    </button>
                    <button
                        className={`${styles.controlButton} ${mapType === 'satellite' ? styles.active : ''}`}
                        onClick={() => setMapType('satellite')}
                    >
                        Satellite
                    </button>
                </div>

                <iframe
                    src={mapSrc}
                    className={styles.mapFrame}
                    allowFullScreen={true}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Apple Care One Head Office Map"
                ></iframe>
            </motion.div>
        </section>
    );
}
