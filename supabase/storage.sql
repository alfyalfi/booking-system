-- Storage policies for payment-proofs and documents buckets

-- Payment proofs: consumers upload, staff read
CREATE POLICY "Consumers upload payment proofs"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'payment-proofs');

CREATE POLICY "Users view payment proofs"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'payment-proofs');

-- Documents: consumers and staff upload/read
CREATE POLICY "Users upload documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'documents');

CREATE POLICY "Users view documents"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'documents');

CREATE POLICY "Users update documents"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'documents');
