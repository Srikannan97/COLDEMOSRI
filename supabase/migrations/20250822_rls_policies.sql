-- Enable and define consent-aware RLS policies for responses and document_attachments

-- RESPONSES
ALTER TABLE responses ENABLE ROW LEVEL SECURITY;

-- Owner can SELECT own responses
CREATE POLICY IF NOT EXISTS responses_owner_select ON responses
  FOR SELECT USING (user_id = auth.uid());

-- Partner can SELECT if same couple and the owner consented to share_with_partner
CREATE POLICY IF NOT EXISTS responses_partner_select ON responses
  FOR SELECT USING (
    EXISTS (
      SELECT 1
      FROM couple_members cm_self
      JOIN couple_members cm_owner ON cm_owner.couple_id = cm_self.couple_id AND cm_owner.user_id = responses.user_id
      JOIN consents c ON c.couple_id = cm_self.couple_id AND c.user_id = responses.user_id
      WHERE cm_self.user_id = auth.uid()
        AND COALESCE(c.share_with_partner, false) = true
    )
  );

-- Coach/Admin can SELECT if same couple AND share_with_coach true
CREATE POLICY IF NOT EXISTS responses_coach_select ON responses
  FOR SELECT USING (
    EXISTS (
      SELECT 1
      FROM user_profiles up
      WHERE up.id = auth.uid() AND up.role IN ('coach','admin')
    )
    AND EXISTS (
      SELECT 1
      FROM couple_members cm_self
      JOIN couple_members cm_owner ON cm_owner.couple_id = cm_self.couple_id AND cm_owner.user_id = responses.user_id
      JOIN consents c ON c.couple_id = cm_self.couple_id AND c.user_id = responses.user_id
      WHERE cm_self.user_id = auth.uid()
        AND COALESCE(c.share_with_coach, false) = true
    )
  );

-- DOCUMENT ATTACHMENTS
ALTER TABLE document_attachments ENABLE ROW LEVEL SECURITY;

-- Owner select
CREATE POLICY IF NOT EXISTS attachments_owner_select ON document_attachments
  FOR SELECT USING (user_id = auth.uid());

-- Partner select if share_with_partner
CREATE POLICY IF NOT EXISTS attachments_partner_select ON document_attachments
  FOR SELECT USING (
    EXISTS (
      SELECT 1
      FROM couple_members cm_self
      JOIN couple_members cm_owner ON cm_owner.couple_id = cm_self.couple_id AND cm_owner.user_id = document_attachments.user_id
      JOIN consents c ON c.couple_id = cm_self.couple_id AND c.user_id = document_attachments.user_id
      WHERE cm_self.user_id = auth.uid()
        AND COALESCE(c.share_with_partner, false) = true
    )
  );

-- Coach/Admin select: require share_with_coach, and for media types require share_media_with_coach
CREATE POLICY IF NOT EXISTS attachments_coach_select ON document_attachments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM user_profiles up WHERE up.id = auth.uid() AND up.role IN ('coach','admin'))
    AND EXISTS (
      SELECT 1
      FROM couple_members cm_self
      JOIN couple_members cm_owner ON cm_owner.couple_id = cm_self.couple_id AND cm_owner.user_id = document_attachments.user_id
      JOIN consents c ON c.couple_id = cm_self.couple_id AND c.user_id = document_attachments.user_id
      WHERE cm_self.user_id = auth.uid()
        AND (
          COALESCE(c.share_with_coach, false) = true
          OR (
            document_attachments.entity_type IN ('handwriting_photo','face_photo','palmistry_image')
            AND COALESCE(c.share_media_with_coach, false) = true
          )
        )
    )
  );

