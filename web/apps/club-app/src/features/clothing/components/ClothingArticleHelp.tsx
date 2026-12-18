import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { ARTICLE_HELP_COPY } from '../clothing-help-copy';

export const ClothingArticleHelp: FC = () => (
  <ScreenHelp>
    <KkHelp.Hint>
      <KkHelp.Title>{ARTICLE_HELP_COPY.pick.title}</KkHelp.Title>
      <KkHelp.Text>{ARTICLE_HELP_COPY.pick.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{ARTICLE_HELP_COPY.stock.title}</KkHelp.Title>
      <KkHelp.Text>{ARTICLE_HELP_COPY.stock.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{ARTICLE_HELP_COPY.loan.title}</KkHelp.Title>
      <KkHelp.Text>{ARTICLE_HELP_COPY.loan.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{ARTICLE_HELP_COPY.add.title}</KkHelp.Title>
      <KkHelp.Text>{ARTICLE_HELP_COPY.add.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{ARTICLE_HELP_COPY.personalise.title}</KkHelp.Title>
      <KkHelp.Text>{ARTICLE_HELP_COPY.personalise.text}</KkHelp.Text>
    </KkHelp.Hint>
  </ScreenHelp>
);
