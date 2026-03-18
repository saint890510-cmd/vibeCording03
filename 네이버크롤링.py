
# PyQt5를 사용한 네이버 기사 크롤링 GUI 앱
import sys
import requests
from bs4 import BeautifulSoup
from PyQt5.QtWidgets import QApplication, QWidget, QVBoxLayout, QPushButton, QTextEdit, QLabel, QFileDialog, QMessageBox


# openpyxl 임포트
import openpyxl

class NaverNewsCrawler(QWidget):
    def __init__(self):
        super().__init__()
        self.news_data = []  # (제목, 내용) 튜플 리스트
        self.initUI()

    def initUI(self):
        self.setWindowTitle('네이버 뉴스 크롤러')
        self.setGeometry(100, 100, 600, 500)

        layout = QVBoxLayout()

        self.info_label = QLabel('네이버에서 "반도체" 관련 기사 제목과 내용을 가져옵니다.')
        layout.addWidget(self.info_label)

        self.crawl_btn = QPushButton('기사 크롤링')
        self.crawl_btn.clicked.connect(self.crawl_news)
        layout.addWidget(self.crawl_btn)

        self.save_btn = QPushButton('엑셀로 저장')
        self.save_btn.clicked.connect(self.save_to_excel)
        layout.addWidget(self.save_btn)

        self.result_text = QTextEdit()
        self.result_text.setReadOnly(True)
        layout.addWidget(self.result_text)

        self.setLayout(layout)

    def crawl_news(self):
        url = "https://search.naver.com/search.naver?where=nexearch&sm=top_hty&fbm=0&ie=utf8&query=%EB%B0%98%EB%8F%84%EC%B2%B4&ackey=irdp9801"
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        }
        try:
            response = requests.get(url, headers=headers, timeout=10)
            soup = BeautifulSoup(response.text, "html.parser")
            result = ""
            titles = soup.select(".sds-comps-text-type-headline1")
            contents = soup.select(".sds-comps-text-type-body1")
            self.news_data = []
            for i, (title, content) in enumerate(zip(titles, contents), 1):
                title_text = title.get_text(strip=True)
                content_text = content.get_text(strip=True)
                result += f"[{i}] 제목: {title_text}\n"
                result += f"    내용: {content_text}\n\n"
                self.news_data.append((title_text, content_text))
            if not result:
                result = "기사를 찾을 수 없습니다. (페이지 구조가 변경되었을 수 있습니다.)"
            self.result_text.setPlainText(result)
        except Exception as e:
            self.result_text.setPlainText(f"오류 발생: {e}")

    def save_to_excel(self):
        if not self.news_data:
            QMessageBox.warning(self, "경고", "저장할 데이터가 없습니다. 먼저 크롤링을 해주세요.")
            return
        file_path, _ = QFileDialog.getSaveFileName(self, "엑셀 파일로 저장", "네이버뉴스.xlsx", "Excel Files (*.xlsx)")
        if not file_path:
            return
        try:
            wb = openpyxl.Workbook()
            ws = wb.active
            ws.title = "네이버뉴스"
            ws.append(["제목", "내용"])
            for title, content in self.news_data:
                ws.append([title, content])
            wb.save(file_path)
            QMessageBox.information(self, "저장 완료", f"엑셀 파일로 저장되었습니다:\n{file_path}")
        except Exception as e:
            QMessageBox.critical(self, "오류", f"엑셀 저장 중 오류 발생: {e}")


if __name__ == "__main__":
    app = QApplication(sys.argv)
    window = NaverNewsCrawler()
    window.show()
    sys.exit(app.exec_())
import requests
from bs4 import BeautifulSoup

url = "https://search.naver.com/search.naver?where=nexearch&sm=top_hty&fbm=0&ie=utf8&query=%EB%B0%98%EB%8F%84%EC%B2%B4&ackey=irdp9801"
headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
}

response = requests.get(url, headers=headers)
soup = BeautifulSoup(response.text, "html.parser")

# 신문기사 내용이 들어있는 부분을 선택 (예시: class="news_tit" 등)
articles = soup.select(".news_tit")
for article in articles:
    print(article.get_text())
    print(article['href'])