# MedGo — Known Limitations & Future Roadmap

## 1. Prototype Scope & Known Limitations

1. **Non-Validated Clinical Device:** MedGo's rule-based screening engine is based on established authoritative literature (WHO IMAI, AHA ACS, ASA FAST) but has not undergone formal clinical trial verification or regulatory clearance under India's Central Drugs Standard Control Organisation (CDSCO).
2. **Cellular Hardware Prerequisite:** Emergency telephone links (`tel:112`, `tel:108`) rely on a mobile device equipped with an active SIM card and network reception; they cannot place cellular calls on a desktop browser.
3. **Speech Recognition Browser Variability:** Web Speech API speech-to-text accuracy in regional languages (Telugu, Hindi) depends on the underlying browser engine (e.g. Google Chrome / Android WebView) and requires online cloud speech models on some platforms.
4. **Synthetic Demonstration Data:** In accordance with healthcare hackathon ethics, all demo patients, consultations, and prescriptions use synthetic data with visible watermarks.

## 2. Future Improvements

- Integration with Ayushman Bharat Digital Mission (ABDM) and Ayushman Bharat Health Account (ABHA) IDs.
- On-device lightweight OCR via WebAssembly Tesseract for offline lab report scanning.
- Bluetooth Low Energy (BLE) integration with low-cost blood pressure monitors and pulse oximeters.
- P2P mesh network synchronization for remote villages with prolonged internet outages.
