require "open3"

class SkillstoreGlibcRequirement < Requirement
  fatal true
  satisfy(build_env: false) do
    begin
      output, status = Open3.capture2({"LC_ALL" => "C"}, "/usr/bin/getconf", "GNU_LIBC_VERSION")
      match = /\Aglibc ([0-9]{1,4})\.([0-9]{1,4})(?:\.[0-9]{1,4})?\n?\z/.match(output)
      status.success? && match && ([match[1].to_i, match[2].to_i] <=> [2, 39]) >= 0
    rescue SystemCallError
      false
    end
  end
  def message
    "Skillstore Rust preview on Linux requires glibc 2.39 or later."
  end
end

class SoulsteadsAgentSkillstoreRust < Formula
  desc "Soulsteads Agent Skillstore native preview"
  homepage "https://github.com/soulsteads/soulsteads-agent-skillstore"
  version "0.2.0-beta.1"
  license "Apache-2.0"
  on_linux do
    depends_on SkillstoreGlibcRequirement
  end
  on_macos do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-skillstore/releases/download/rust-v0.2.0-beta.1/soulsteads-agent-skillstore-rust-0.2.0-beta.1-macos-arm64.tar.gz"
      sha256 "b4a5e3f134a7c1260472890d9934e9289f25aa9f8fa8bb93dbf500d0c4eaa424"
    end
  end
  on_macos do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-skillstore/releases/download/rust-v0.2.0-beta.1/soulsteads-agent-skillstore-rust-0.2.0-beta.1-macos-x86_64.tar.gz"
      sha256 "5fb765ab91c2b0aca8fe8a07b3af4016cb162b2833619a9481d845e9aff8841d"
    end
  end
  on_linux do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-skillstore/releases/download/rust-v0.2.0-beta.1/soulsteads-agent-skillstore-rust-0.2.0-beta.1-linux-arm64.tar.gz"
      sha256 "1d3f67018c1a7f2d5608105cf91b42591bd0f19618487283a4e16530d359e28c"
    end
  end
  on_linux do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-skillstore/releases/download/rust-v0.2.0-beta.1/soulsteads-agent-skillstore-rust-0.2.0-beta.1-linux-amd64.tar.gz"
      sha256 "8be568e612720aa87f6e452a789c43a173db659e1bbbf3143fb178156758b9a2"
    end
  end
  def install
    doc.install "LICENSE", "NOTICE"
    libexec.install "bin", "plugins", "integrations"
    doc.install "third-party"
    bin.install_symlink libexec/"bin/soulsteads-skillstore-rust"
  end
  test do
    system bin/"soulsteads-skillstore-rust", "--help"
  end
end
